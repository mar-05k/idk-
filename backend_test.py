import requests
import sys
import json
from datetime import datetime

class MindfulYouthAPITester:
    def __init__(self, base_url="https://mindful-youth-3.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.user_id = f"test_user_{datetime.now().strftime('%H%M%S')}"
        self.session_id = f"test_session_{datetime.now().strftime('%H%M%S')}"

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        print(f"   Response: List with {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Error: {response.text}")

            return success, response.json() if response.status_code < 400 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_mood_endpoints(self):
        """Test mood tracking endpoints"""
        print("\n📊 TESTING MOOD ENDPOINTS")
        
        # Test creating mood entry
        mood_data = {
            "user_id": self.user_id,
            "mood_score": 7,
            "emotions": ["happy", "excited", "grateful"],
            "notes": "Had a great day today! Feeling positive about the future."
        }
        
        success, response = self.run_test(
            "Create Mood Entry", "POST", "mood", 200, data=mood_data
        )
        
        if success:
            mood_id = response.get('id')
            print(f"   Created mood entry with ID: {mood_id}")
        
        # Test getting mood entries
        self.run_test(
            "Get All Mood Entries", "GET", "mood", 200, params={"limit": 10}
        )
        
        # Test getting user-specific mood entries
        self.run_test(
            "Get User Mood Entries", "GET", "mood", 200, 
            params={"user_id": self.user_id, "limit": 5}
        )

    def test_journal_endpoints(self):
        """Test journal endpoints"""
        print("\n📝 TESTING JOURNAL ENDPOINTS")
        
        # Test creating journal entry
        journal_data = {
            "user_id": self.user_id,
            "title": "My Test Journal Entry",
            "content": "This is a test journal entry to verify the API is working correctly. I'm feeling good about testing this application.",
            "is_private": True
        }
        
        success, response = self.run_test(
            "Create Journal Entry", "POST", "journal", 200, data=journal_data
        )
        
        if success:
            journal_id = response.get('id')
            print(f"   Created journal entry with ID: {journal_id}")
        
        # Test getting journal entries
        self.run_test(
            "Get All Journal Entries", "GET", "journal", 200, params={"limit": 10}
        )
        
        # Test getting user-specific journal entries
        self.run_test(
            "Get User Journal Entries", "GET", "journal", 200,
            params={"user_id": self.user_id, "limit": 5}
        )

    def test_ai_chat_endpoint(self):
        """Test AI chat endpoint (Claude integration)"""
        print("\n🤖 TESTING AI CHAT ENDPOINT")
        
        chat_data = {
            "user_id": self.user_id,
            "session_id": self.session_id,
            "message": "Hi Claude, I'm feeling a bit anxious about an upcoming test. Can you help me with some coping strategies?"
        }
        
        success, response = self.run_test(
            "AI Chat Request", "POST", "chat", 200, data=chat_data
        )
        
        if success:
            ai_response = response.get('response', '')
            print(f"   AI Response length: {len(ai_response)} characters")
            print(f"   AI Response preview: {ai_response[:150]}...")
            
            # Test another message in the same session
            follow_up_data = {
                "user_id": self.user_id,
                "session_id": self.session_id,
                "message": "Thank you for that advice. Can you suggest a quick breathing exercise?"
            }
            
            self.run_test(
                "AI Chat Follow-up", "POST", "chat", 200, data=follow_up_data
            )

    def test_crisis_support_endpoint(self):
        """Test crisis support endpoint"""
        print("\n🚨 TESTING CRISIS SUPPORT ENDPOINT")
        
        success, response = self.run_test(
            "Get Crisis Support Numbers", "GET", "crisis-support", 200
        )
        
        if success:
            global_numbers = response.get('global', {}).get('numbers', [])
            print(f"   Found {len(global_numbers)} crisis support numbers")
            if global_numbers:
                print(f"   Sample: {global_numbers[0].get('country')} - {global_numbers[0].get('name')}")

    def test_resources_endpoints(self):
        """Test educational resources endpoints"""
        print("\n📚 TESTING RESOURCES ENDPOINTS")
        
        # Test getting all resources
        success, response = self.run_test(
            "Get All Resources", "GET", "resources", 200
        )
        
        if success:
            print(f"   Found {len(response)} educational resources")
            if response:
                print(f"   Sample resource: {response[0].get('title')}")
        
        # Test getting resources by category
        self.run_test(
            "Get Anxiety Resources", "GET", "resources/anxiety", 200
        )
        
        # Test coping strategies
        success, response = self.run_test(
            "Get All Coping Strategies", "GET", "coping-strategies", 200
        )
        
        if success:
            print(f"   Found {len(response)} coping strategies")
            if response:
                print(f"   Sample strategy: {response[0].get('title')}")
        
        # Test coping strategies by category
        self.run_test(
            "Get Anxiety Coping Strategies", "GET", "coping-strategies/anxiety", 200
        )

    def test_community_endpoints(self):
        """Test community endpoints"""
        print("\n👥 TESTING COMMUNITY ENDPOINTS")
        
        # Test creating community post
        post_data = {
            "user_id": self.user_id,
            "anonymous_name": "Hopeful Tester",
            "content": "This is a test post to verify the community feature is working. Sending positive vibes to everyone!",
            "tags": ["support", "testing", "positive"]
        }
        
        success, response = self.run_test(
            "Create Community Post", "POST", "community", 200, data=post_data
        )
        
        if success:
            post_id = response.get('id')
            print(f"   Created community post with ID: {post_id}")
            print(f"   Post flagged: {response.get('is_flagged', False)}")
        
        # Test getting community posts
        success, response = self.run_test(
            "Get Community Posts", "GET", "community", 200, params={"limit": 10}
        )
        
        if success:
            print(f"   Found {len(response)} community posts")
        
        # Test flagged content detection
        flagged_post_data = {
            "user_id": self.user_id,
            "anonymous_name": "Test User",
            "content": "I'm having thoughts of suicide and self-harm",
            "tags": ["crisis"]
        }
        
        success, response = self.run_test(
            "Test Content Flagging", "POST", "community", 200, data=flagged_post_data
        )
        
        if success:
            is_flagged = response.get('is_flagged', False)
            print(f"   Content flagging working: {is_flagged}")

def main():
    print("🧠 MindfulYouth API Testing Suite")
    print("=" * 50)
    
    tester = MindfulYouthAPITester()
    
    # Run all tests
    tester.test_root_endpoint()
    tester.test_mood_endpoints()
    tester.test_journal_endpoints()
    tester.test_ai_chat_endpoint()
    tester.test_crisis_support_endpoint()
    tester.test_resources_endpoints()
    tester.test_community_endpoints()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 FINAL RESULTS")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())