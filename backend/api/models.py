from django.db import models
import datetime

class User(models.Model):
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255) # Simple for demo
    role = models.CharField(max_length=20, choices=[('Student', 'Student'), ('Counsellor', 'Counsellor')])
    first_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email

class StudentProfile(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='student_profile')
    department = models.CharField(max_length=100)
    year = models.IntegerField()
    total_sports_points = models.IntegerField(default=0)
    total_academics_points = models.FloatField(default=0.0)

    def __str__(self):
        return f"{self.user.email} - {self.department}"

class AchievementCategory(models.Model):
    module = models.CharField(max_length=20, choices=[('Sports', 'Sports'), ('Academics', 'Academics')])
    category_name = models.CharField(max_length=255)
    rules = models.JSONField(default=dict) # Points rules, e.g., {"Winner": 10, "1st Runner": 7, "Participation": 3}

    def __str__(self):
        return f"{self.module} - {self.category_name}"

class Submission(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='submissions')
    module = models.CharField(max_length=20, choices=[('Sports', 'Sports'), ('Academics', 'Academics')])
    category = models.ForeignKey(AchievementCategory, on_delete=models.CASCADE)
    achievement_type = models.CharField(max_length=100) # e.g., 'Winner', 'Reputed', '9-10'
    proof_url = models.URLField()
    status = models.CharField(max_length=20, choices=[('Pending', 'Pending'), ('Approved', 'Approved'), ('Rejected', 'Rejected')], default='Pending')
    points_awarded = models.FloatField(default=0.0)
    remarks = models.TextField(blank=True, null=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(blank=True, null=True)
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.student.user.email} - {self.module} - {self.achievement_type}"
