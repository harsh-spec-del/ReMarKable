import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from api.models import AchievementCategory

def seed():
    if AchievementCategory.objects.exists():
        print("Categories already exist. Skipping.")
        return

    categories = [
        # Sports
        {'module': 'Sports', 'category_name': 'Inter College', 'rules': {'Winner': 10, '1st Runner': 7, '2nd Runner': 5}},
        {'module': 'Sports', 'category_name': 'Zonal', 'rules': {'Winner': 15, '1st Runner': 10, '2nd Runner': 7}},
        {'module': 'Sports', 'category_name': 'State', 'rules': {'Winner': 25, '1st Runner': 17, '2nd Runner': 15, 'Participated': 12}},
        {'module': 'Sports', 'category_name': 'National', 'rules': {'Winner': 50, '1st Runner': 30, '2nd Runner': 25, 'Participated': 20}},
        
        # Academics
        {'module': 'Academics', 'category_name': 'Hackathons', 'rules': {'Winner': 10, '1st Runner': 7, '2nd Runner': 5, 'Participation': 3}},
        {'module': 'Academics', 'category_name': 'Internships', 'rules': {'Reputed': 10, 'Normal': 5}},
        {'module': 'Academics', 'category_name': 'Certifications', 'rules': {'Reputed': 7, 'Normal': 5}},
        {'module': 'Academics', 'category_name': 'CGPA', 'rules': {'9-10': 7, '8-8.9': 5, '7-7.9': 3, '<7': 1.5}},
    ]

    for cat in categories:
        AchievementCategory.objects.create(**cat)
    
    print("Database seeded successfully with achievement categories!")

if __name__ == '__main__':
    seed()
