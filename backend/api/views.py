import jwt
import datetime
from django.utils import timezone
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import User, StudentProfile, AchievementCategory, Submission
from .serializers import UserSerializer, StudentProfileSerializer, AchievementCategorySerializer, SubmissionSerializer

def get_user_from_request(request):
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return None
    token = auth_header.split(' ')[1]
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
        return User.objects.get(id=payload['user_id'])
    except:
        return None

class AuthLoginView(APIView):
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        role = request.data.get('role', 'Student')
        
        if not email or not password:
            return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            user = User.objects.filter(email=email).first()
            
            if user:
                if user.password == password:
                    now = timezone.now()
                    payload = {
                        'user_id': user.id,
                        'email': user.email,
                        'role': user.role,
                        'exp': now + datetime.timedelta(days=1),
                        'iat': now,
                    }
                    token = jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')
                    profile_id = None
                    if user.role == 'Student':
                        profile_obj = StudentProfile.objects.filter(user=user).first()
                        if profile_obj: profile_id = profile_obj.id
                    return Response({'token': token, 'user': UserSerializer(user).data, 'profile_id': profile_id, 'status': 'success'})
                else:
                    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
            else:
                user = User.objects.create(email=email, password=password, role=role, first_name=email.split('@')[0])
                profile_id = None
                if role == 'Student':
                    sp = StudentProfile.objects.create(user=user, department='CSE', year=3)
                    profile_id = sp.id
                    
                now = timezone.now()
                payload = {
                    'user_id': user.id,
                    'email': user.email,
                    'role': user.role,
                    'exp': now + datetime.timedelta(days=1),
                    'iat': now,
                }
                token = jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')
                return Response({'token': token, 'user': UserSerializer(user).data, 'profile_id': profile_id, 'status': 'success'}, status=status.HTTP_201_CREATED)
                
        except Exception as e:
            print(f"Login error: {e}")
            return Response({'error': 'Internal Server Error', 'details': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SubmissionListCreateView(APIView):
    def get(self, request):
        user = get_user_from_request(request)
        if not user: return Response(status=401)
        
        module = request.query_params.get('module')
        query = {}
        if module: query['module'] = module
        
        if user.role == 'Student':
            profile = StudentProfile.objects.get(user=user)
            query['student'] = profile
            
        submissions = Submission.objects.filter(**query).order_by('-submitted_at')
        serializer = SubmissionSerializer(submissions, many=True)
        return Response(serializer.data)

    def post(self, request):
        user = get_user_from_request(request)
        if not user or user.role != 'Student': return Response(status=403)
        
        serializer = SubmissionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

class SubmissionReviewView(APIView):
    def patch(self, request, pk):
        user = get_user_from_request(request)
        if not user or user.role != 'Counsellor': return Response(status=403)
        
        try:
            submission = Submission.objects.get(id=pk)
        except Submission.DoesNotExist:
            return Response(status=404)
            
        status_val = request.data.get('status')
        remarks = request.data.get('remarks')
        points_awarded = float(request.data.get('points_awarded', 0))
        
        submission.status = status_val
        submission.remarks = remarks
        submission.points_awarded = points_awarded
        submission.reviewed_by = user
        submission.reviewed_at = timezone.now()
        submission.save()
        
        if status_val == 'Approved':
            student = submission.student
            if submission.module == 'Sports':
                student.total_sports_points += int(points_awarded)
            else:
                student.total_academics_points += points_awarded
            student.save()
            
        return Response(SubmissionSerializer(submission).data)

class LeaderboardView(APIView):
    def get(self, request):
        module = request.query_params.get('module', 'Overall')
        limit = int(request.query_params.get('limit', 10))
        
        if module == 'Sports':
            students = StudentProfile.objects.all().order_by('-total_sports_points')[:limit]
        elif module == 'Academics':
            students = StudentProfile.objects.all().order_by('-total_academics_points')[:limit]
        else:
            students = StudentProfile.objects.all()
            students = sorted(students, 
                              key=lambda s: s.total_sports_points + s.total_academics_points, 
                              reverse=True)[:limit]
                              
        data = []
        for index, s in enumerate(students):
            user = s.user
            data.append({
                'rank': index + 1,
                'student_id': s.id,
                'name': f"{user.first_name} {user.last_name or ''}".strip() or user.email.split('@')[0],
                'department': s.department,
                'year': s.year,
                'sports_points': s.total_sports_points,
                'academics_points': s.total_academics_points,
                'total_points': s.total_sports_points + s.total_academics_points
            })
            
        return Response(data)

class CategoriesView(APIView):
    def get(self, request):
        module = request.query_params.get('module')
        query = {}
        if module: query['module'] = module
        categories = AchievementCategory.objects.filter(**query)
        serializer = AchievementCategorySerializer(categories, many=True)
        return Response(serializer.data)
