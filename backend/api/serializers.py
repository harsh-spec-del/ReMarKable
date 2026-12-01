from rest_framework import serializers
from .models import User, StudentProfile, AchievementCategory, Submission

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'role', 'first_name', 'last_name', 'created_at')

class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = StudentProfile
        fields = '__all__'

class AchievementCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = AchievementCategory
        fields = '__all__'

class SubmissionSerializer(serializers.ModelSerializer):
    student = StudentProfileSerializer(read_only=True)
    category = AchievementCategorySerializer(read_only=True)
    student_id = serializers.IntegerField(write_only=True)
    category_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Submission
        fields = '__all__'
        
    def create(self, validated_data):
        student_id = validated_data.pop('student_id')
        category_id = validated_data.pop('category_id')
        student = StudentProfile.objects.get(id=student_id)
        category = AchievementCategory.objects.get(id=category_id)
        
        submission = Submission.objects.create(**validated_data, student=student, category=category)
        return submission
