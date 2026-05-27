from django.test import TestCase
from django.contrib.auth import get_user_model
from core.models import College, SelfAssessment

User = get_user_model()

class SelfAssessmentScoringTestCase(TestCase):
	def setUp(self):
		self.college = College.objects.create(name="Test College", code="tst")
		self.user = User.objects.create_user(
			email="principal@test.edu",
			password="password123",
			role=User.Role.PRINCIPAL,
			college=self.college
		)

	def test_calculate_scores_basic(self):
		# Create a SelfAssessment with basic data
		criteria_data = {
			# 1.2.1 Add-on count sum = 26 (Score 4)
			"c2": {"y1": "5", "y2": "5", "y3": "6", "y4": "5", "y5": "5"},
			# 1.2.2 Average = 45% (Score 3)
			"c3": {"y1": "40%", "y2": "50%", "y3": "40%", "y4": "50%", "y5": "45"},
			# 1.3.2 Latest year = 36% (Score 4)
			"c5": {"y3": "20%", "y4": "30%", "y5": "36%"},
			# 1.4.1 Feedback Option B (Score 3)
			"c1_4_1": "B",
			# 2.1.1 Enrolment average = 75% (Score 3)
			"c6": {"y3": "70", "y4": "80", "y5": "75"},
			# 2.1.2 Reserved filled = 85% (Score 4)
			"c7": {"y3": "85", "y4": "85", "y5": "85"},
			# 2.2.1 ratio = 25:1 (Score 3)
			"c8": {"y3": "20:1", "y4": "25:1", "y5": "25:1"},
			# 2.4.1 sanctioned % = 60% (Score 2)
			"c10": {"y3": "60", "y4": "60", "y5": "60"},
			# 2.4.2 PhD % = 55% (Score 2)
			"c11": {"y3": "55", "y4": "55", "y5": "55"},
			# 2.6.3 pass % = 92% (Score 4)
			"c14": {"y3": "92", "y4": "92", "y5": "92"},
		}

		sa = SelfAssessment.objects.create(
			college_user=self.user,
			criteria_data=criteria_data
		)

		res = sa.calculate_scores()
		scores = res['metric_scores']

		self.assertEqual(scores['1.2.1'], 4)
		self.assertEqual(scores['1.2.2'], 3)
		self.assertEqual(scores['1.3.2'], 4)
		self.assertEqual(scores['1.4.1'], 3)
		self.assertEqual(scores['2.1.1'], 3)
		self.assertEqual(scores['2.1.2'], 4)
		self.assertEqual(scores['2.2.1'], 3)
		self.assertEqual(scores['2.4.1'], 2)
		self.assertEqual(scores['2.4.2'], 2)
		self.assertEqual(scores['2.6.3'], 4)
