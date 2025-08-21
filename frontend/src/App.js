import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { AlertCircle, Heart, MessageCircle, BookOpen, Phone, Users, Brain, Activity, Smile, Meh, Frown } from 'lucide-react';
import { Alert, AlertDescription } from './components/ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Main Dashboard Component
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('mood');
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');

  // Initialize user session
  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedUserName = localStorage.getItem('userName');
    
    if (!storedUserId) {
      const newUserId = `user_${Date.now()}`;
      localStorage.setItem('userId', newUserId);
      setUserId(newUserId);
    } else {
      setUserId(storedUserId);
      setUserName(storedUserName || '');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-indigo-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">MindfulYouth</h1>
                <p className="text-sm text-gray-600">Your mental wellness companion</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {userName && <span className="text-gray-700">Hi, {userName}!</span>}
              <Button 
                variant="outline" 
                className="text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setActiveTab('crisis')}
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Crisis Support
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Navigation Tabs */}
          <TabsList className="grid grid-cols-7 gap-2 mb-8 p-2 bg-white/60 backdrop-blur-md rounded-2xl border border-indigo-100">
            <TabsTrigger value="mood" className="flex items-center space-x-2 rounded-xl">
              <Smile className="w-4 h-4" />
              <span>Mood</span>
            </TabsTrigger>
            <TabsTrigger value="journal" className="flex items-center space-x-2 rounded-xl">
              <BookOpen className="w-4 h-4" />
              <span>Journal</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center space-x-2 rounded-xl">
              <MessageCircle className="w-4 h-4" />
              <span>AI Chat</span>
            </TabsTrigger>
            <TabsTrigger value="resources" className="flex items-center space-x-2 rounded-xl">
              <Brain className="w-4 h-4" />
              <span>Resources</span>
            </TabsTrigger>
            <TabsTrigger value="wellness" className="flex items-center space-x-2 rounded-xl">
              <Activity className="w-4 h-4" />
              <span>Wellness</span>
            </TabsTrigger>
            <TabsTrigger value="community" className="flex items-center space-x-2 rounded-xl">
              <Users className="w-4 h-4" />
              <span>Community</span>
            </TabsTrigger>
            <TabsTrigger value="crisis" className="flex items-center space-x-2 rounded-xl text-red-600">
              <Phone className="w-4 h-4" />
              <span>Crisis</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Contents */}
          <TabsContent value="mood">
            <MoodTracker userId={userId} />
          </TabsContent>

          <TabsContent value="journal">
            <JournalSection userId={userId} />
          </TabsContent>

          <TabsContent value="chat">
            <AIChat userId={userId} />
          </TabsContent>

          <TabsContent value="resources">
            <EducationalResources />
          </TabsContent>

          <TabsContent value="wellness">
            <WellnessSection />
          </TabsContent>

          <TabsContent value="community">
            <CommunitySection userId={userId} />
          </TabsContent>

          <TabsContent value="crisis">
            <CrisisSupport />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// Mood Tracker Component
const MoodTracker = ({ userId }) => {
  const [moodScore, setMoodScore] = useState(5);
  const [selectedEmotions, setSelectedEmotions] = useState([]);
  const [notes, setNotes] = useState('');
  const [recentMoods, setRecentMoods] = useState([]);

  const emotions = ['happy', 'sad', 'angry', 'anxious', 'excited', 'tired', 'stressed', 'calm', 'frustrated', 'grateful'];
  const moodColors = {
    1: 'from-red-500 to-red-600', 2: 'from-red-400 to-red-500', 3: 'from-orange-400 to-orange-500',
    4: 'from-yellow-400 to-yellow-500', 5: 'from-blue-400 to-blue-500', 6: 'from-green-400 to-green-500',
    7: 'from-green-500 to-green-600', 8: 'from-emerald-500 to-emerald-600', 9: 'from-teal-500 to-teal-600',
    10: 'from-indigo-500 to-purple-600'
  };

  useEffect(() => {
    fetchRecentMoods();
  }, [userId]);

  const fetchRecentMoods = async () => {
    try {
      const response = await axios.get(`${API}/mood?user_id=${userId}&limit=7`);
      setRecentMoods(response.data);
    } catch (error) {
      console.error('Error fetching moods:', error);
    }
  };

  const handleEmotionToggle = (emotion) => {
    setSelectedEmotions(prev => 
      prev.includes(emotion) 
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const saveMoodEntry = async () => {
    try {
      await axios.post(`${API}/mood`, {
        user_id: userId,
        mood_score: moodScore,
        emotions: selectedEmotions,
        notes: notes
      });
      
      setNotes('');
      setSelectedEmotions([]);
      fetchRecentMoods();
    } catch (error) {
      console.error('Error saving mood:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">How are you feeling today?</CardTitle>
          <CardDescription>Track your mood and emotions to better understand your mental wellbeing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mood Scale */}
          <div className="space-y-4">
            <label className="text-lg font-medium text-gray-800">Mood Scale (1-10)</label>
            <div className="flex items-center space-x-2">
              <Frown className="w-6 h-6 text-red-500" />
              <input 
                type="range" 
                min="1" 
                max="10" 
                value={moodScore}
                onChange={(e) => setMoodScore(parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <Smile className="w-6 h-6 text-green-500" />
            </div>
            <div className={`w-20 h-20 mx-auto rounded-full bg-gradient-to-br ${moodColors[moodScore]} flex items-center justify-center text-white text-2xl font-bold`}>
              {moodScore}
            </div>
          </div>

          {/* Emotions */}
          <div className="space-y-4">
            <label className="text-lg font-medium text-gray-800">What emotions are you feeling?</label>
            <div className="flex flex-wrap gap-2">
              {emotions.map((emotion) => (
                <Badge
                  key={emotion}
                  variant={selectedEmotions.includes(emotion) ? "default" : "outline"}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedEmotions.includes(emotion) 
                      ? 'bg-indigo-500 text-white' 
                      : 'hover:bg-indigo-50 text-gray-700'
                  }`}
                  onClick={() => handleEmotionToggle(emotion)}
                >
                  {emotion}
                </Badge>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-4">
            <label className="text-lg font-medium text-gray-800">Any additional thoughts? (Optional)</label>
            <Textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind today? Any specific events or feelings you'd like to note..."
              className="min-h-[100px] bg-white/50 border-indigo-200 focus:border-indigo-400"
            />
          </div>

          <Button 
            onClick={saveMoodEntry}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
          >
            Save Today's Mood
          </Button>
        </CardContent>
      </Card>

      {/* Recent Moods */}
      {recentMoods.length > 0 && (
        <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Your Recent Moods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentMoods.map((mood) => (
                <div key={mood.id} className="p-4 bg-white/50 rounded-xl border border-indigo-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">{new Date(mood.timestamp).toLocaleDateString()}</span>
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${moodColors[mood.mood_score]} flex items-center justify-center text-white text-sm font-bold`}>
                      {mood.mood_score}
                    </div>
                  </div>
                  {mood.emotions.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {mood.emotions.map((emotion, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {emotion}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {mood.notes && <p className="text-sm text-gray-700 truncate">{mood.notes}</p>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Journal Section Component
const JournalSection = ({ userId }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    fetchJournalEntries();
  }, [userId]);

  const fetchJournalEntries = async () => {
    try {
      const response = await axios.get(`${API}/journal?user_id=${userId}`);
      setEntries(response.data);
    } catch (error) {
      console.error('Error fetching journal entries:', error);
    }
  };

  const saveJournalEntry = async () => {
    try {
      await axios.post(`${API}/journal`, {
        user_id: userId,
        title: title || `Entry from ${new Date().toLocaleDateString()}`,
        content: content,
        is_private: true
      });
      
      setTitle('');
      setContent('');
      fetchJournalEntries();
    } catch (error) {
      console.error('Error saving journal entry:', error);
    }
  };

  const journalPrompts = [
    "What am I grateful for today?",
    "What challenged me today and how did I handle it?",
    "What made me smile today?",
    "What would I tell my past self?",
    "What are my hopes for tomorrow?"
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">Personal Journal</CardTitle>
          <CardDescription>A safe space for your thoughts and reflections</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Input 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Entry title (optional)"
            className="bg-white/50 border-indigo-200 focus:border-indigo-400"
          />
          
          <Textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind? Write freely here..."
            className="min-h-[200px] bg-white/50 border-indigo-200 focus:border-indigo-400"
          />
          
          <Button 
            onClick={saveJournalEntry}
            disabled={!content.trim()}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-2 px-6 rounded-xl transition-all duration-200"
          >
            Save Entry
          </Button>
        </CardContent>
      </Card>

      {/* Journal Prompts */}
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Writing Prompts</CardTitle>
          <CardDescription>Need inspiration? Try one of these prompts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {journalPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => setContent(prompt + '\n\n')}
                className="w-full text-left p-3 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors duration-200 text-gray-700"
              >
                {prompt}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Entries */}
      {entries.length > 0 && (
        <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Your Recent Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="p-4 bg-white/50 rounded-xl border border-indigo-100">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{entry.title}</h4>
                    <span className="text-sm text-gray-600">{new Date(entry.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-700 line-clamp-3">{entry.content}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// AI Chat Component
const AIChat = ({ userId }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(`session_${Date.now()}`);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = inputMessage;
    setInputMessage('');
    setMessages(prev => [...prev, { type: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        user_id: userId,
        session_id: sessionId,
        message: userMessage
      });

      setMessages(prev => [...prev, { type: 'ai', content: response.data.response }]);
    } catch (error) {
      console.error('Error in AI chat:', error);
      setMessages(prev => [...prev, { 
        type: 'ai', 
        content: "I'm sorry, I'm having trouble connecting right now. Please try again later." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg h-[600px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-2xl text-gray-900">Chat with Claude</CardTitle>
        <CardDescription>Your compassionate AI companion for mental health support</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col space-y-4">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-white/30 rounded-xl">
          {messages.length === 0 && (
            <div className="text-center text-gray-600 mt-8">
              <MessageCircle className="w-12 h-12 mx-auto mb-4 text-indigo-400" />
              <p>Hi! I'm Claude, your mental health support companion.</p>
              <p className="text-sm mt-2">Feel free to share what's on your mind - I'm here to listen and support you.</p>
            </div>
          )}
          
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl ${
                message.type === 'user' 
                  ? 'bg-indigo-500 text-white ml-4' 
                  : 'bg-white text-gray-800 mr-4 shadow-sm'
              }`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-800 p-3 rounded-2xl mr-4 shadow-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Input Area */}
        <div className="flex space-x-2">
          <Input 
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message here..."
            className="flex-1 bg-white/50 border-indigo-200 focus:border-indigo-400"
            disabled={isLoading}
          />
          <Button 
            onClick={sendMessage}
            disabled={isLoading || !inputMessage.trim()}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-6"
          >
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Educational Resources Component
const EducationalResources = () => {
  const [resources, setResources] = useState([]);
  const [copingStrategies, setCopingStrategies] = useState([]);

  useEffect(() => {
    fetchResources();
    fetchCopingStrategies();
  }, []);

  const fetchResources = async () => {
    try {
      const response = await axios.get(`${API}/resources`);
      setResources(response.data);
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const fetchCopingStrategies = async () => {
    try {
      const response = await axios.get(`${API}/coping-strategies`);
      setCopingStrategies(response.data);
    } catch (error) {
      console.error('Error fetching coping strategies:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Educational Resources */}
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">Educational Resources</CardTitle>
          <CardDescription>Learn more about mental health and wellbeing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map((resource) => (
              <div key={resource.id} className="p-4 bg-white/50 rounded-xl border border-indigo-100 hover:bg-white/70 transition-colors duration-200">
                <h4 className="font-semibold text-gray-900 mb-2">{resource.title}</h4>
                <p className="text-gray-700 text-sm mb-3">{resource.content}</p>
                <div className="flex flex-wrap gap-1">
                  {resource.tags.map((tag, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Coping Strategies */}
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">Coping Strategies</CardTitle>
          <CardDescription>Practical techniques to help you feel better</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {copingStrategies.map((strategy) => (
              <div key={strategy.id} className="p-6 bg-white/50 rounded-xl border border-indigo-100">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{strategy.title}</h4>
                  <Badge variant="outline">{strategy.category}</Badge>
                </div>
                <p className="text-gray-700 mb-4">{strategy.description}</p>
                <div className="space-y-2">
                  <h5 className="font-medium text-gray-800">Steps:</h5>
                  <ol className="list-decimal list-inside space-y-1">
                    {strategy.steps.map((step, idx) => (
                      <li key={idx} className="text-sm text-gray-700">{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Wellness Section Component
const WellnessSection = () => {
  return (
    <div className="space-y-6">
      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">Mindfulness & Wellness</CardTitle>
          <CardDescription>Activities to support your mental and physical wellbeing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Breathing Exercise */}
          <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-indigo-200">
            <h4 className="text-xl font-semibold text-gray-900 mb-3">Guided Breathing Exercise</h4>
            <p className="text-gray-700 mb-4">Take a moment to center yourself with this simple breathing technique.</p>
            <Button className="bg-blue-500 hover:bg-blue-600 text-white">
              Start Breathing Exercise
            </Button>
          </div>

          {/* Meditation */}
          <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-emerald-200">
            <h4 className="text-xl font-semibold text-gray-900 mb-3">Mindfulness Meditation</h4>
            <p className="text-gray-700 mb-4">5-minute guided meditation to help you stay present and calm.</p>
            <Button className="bg-green-500 hover:bg-green-600 text-white">
              Start Meditation
            </Button>
          </div>

          {/* Exercise Suggestions */}
          <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
            <h4 className="text-xl font-semibold text-gray-900 mb-3">Physical Activities</h4>
            <p className="text-gray-700 mb-4">Movement can boost your mood and reduce stress.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Activity className="w-6 h-6 text-purple-600" />
                </div>
                <p className="text-sm font-medium text-gray-800">Walking</p>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Activity className="w-6 h-6 text-pink-600" />
                </div>
                <p className="text-sm font-medium text-gray-800">Yoga</p>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Activity className="w-6 h-6 text-indigo-600" />
                </div>
                <p className="text-sm font-medium text-gray-800">Stretching</p>
              </div>
              <div className="text-center p-3 bg-white/50 rounded-xl">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-800">Dancing</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Community Section Component
const CommunitySection = ({ userId }) => {
  const [posts, setPosts] = useState([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [anonymousName, setAnonymousName] = useState('');

  useEffect(() => {
    fetchCommunityPosts();
    generateAnonymousName();
  }, []);

  const generateAnonymousName = () => {
    const adjectives = ['Hopeful', 'Brave', 'Kind', 'Strong', 'Gentle', 'Wise', 'Bright'];
    const nouns = ['Star', 'Moon', 'Ocean', 'Mountain', 'Forest', 'River', 'Sky'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    setAnonymousName(`${adj} ${noun}`);
  };

  const fetchCommunityPosts = async () => {
    try {
      const response = await axios.get(`${API}/community?limit=20`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching community posts:', error);
    }
  };

  const createPost = async () => {
    if (!newPostContent.trim()) return;

    try {
      await axios.post(`${API}/community`, {
        user_id: userId,
        anonymous_name: anonymousName,
        content: newPostContent,
        tags: []
      });
      
      setNewPostContent('');
      generateAnonymousName();
      fetchCommunityPosts();
    } catch (error) {
      console.error('Error creating post:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Alert className="bg-yellow-50 border-yellow-200">
        <AlertCircle className="h-4 w-4 text-yellow-600" />
        <AlertDescription className="text-yellow-800">
          <strong>Community Guidelines:</strong> This is a safe space. Please be kind, supportive, and avoid sharing personal identifying information. Posts mentioning self-harm are flagged for review.
        </AlertDescription>
      </Alert>

      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900">Share Your Thoughts</CardTitle>
          <CardDescription>Connect with others in a supportive environment (posting as: {anonymousName})</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="Share something positive, ask for support, or offer encouragement to others..."
            className="min-h-[100px] bg-white/50 border-indigo-200 focus:border-indigo-400"
          />
          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={generateAnonymousName}>
              Change Anonymous Name
            </Button>
            <Button 
              onClick={createPost}
              disabled={!newPostContent.trim()}
              className="bg-indigo-500 hover:bg-indigo-600 text-white"
            >
              Share Post
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Community Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="p-4 bg-white/50 rounded-xl border border-indigo-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-indigo-600">{post.anonymous_name}</span>
                  <span className="text-sm text-gray-600">{new Date(post.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-800 mb-3">{post.content}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <button className="flex items-center space-x-1 hover:text-indigo-600">
                    <Heart className="w-4 h-4" />
                    <span>{post.likes}</span>
                  </button>
                </div>
              </div>
            ))}
            {posts.length === 0 && (
              <div className="text-center text-gray-600 py-8">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No posts yet. Be the first to share something!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Crisis Support Component
const CrisisSupport = () => {
  const [crisisNumbers, setCrisisNumbers] = useState([]);

  useEffect(() => {
    fetchCrisisSupport();
  }, []);

  const fetchCrisisSupport = async () => {
    try {
      const response = await axios.get(`${API}/crisis-support`);
      setCrisisNumbers(response.data.global.numbers);
    } catch (error) {
      console.error('Error fetching crisis support:', error);
    }
  };

  return (
    <div className="space-y-6">
      <Alert className="bg-red-50 border-red-200">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          <strong>If you're in immediate danger or having thoughts of self-harm, please reach out for help right away.</strong> Your life matters and there are people who want to support you.
        </AlertDescription>
      </Alert>

      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-red-600">Crisis Support & Emergency Numbers</CardTitle>
          <CardDescription>24/7 support is available - you're not alone</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {crisisNumbers.map((helpline, index) => (
              <div key={index} className="p-4 bg-white/50 rounded-xl border border-red-200 hover:bg-white/70 transition-colors duration-200">
                <div className="flex items-center space-x-3 mb-2">
                  <Phone className="w-5 h-5 text-red-600" />
                  <span className="font-semibold text-gray-900">{helpline.country}</span>
                </div>
                <h4 className="font-medium text-gray-800 mb-1">{helpline.name}</h4>
                <p className="text-lg font-bold text-red-600">{helpline.number}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/70 backdrop-blur-md border-0 shadow-lg">
        <CardHeader>
          <CardTitle>When to Seek Help</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
              <h4 className="font-semibold text-orange-800 mb-2">Seek immediate help if you're experiencing:</h4>
              <ul className="list-disc list-inside space-y-1 text-orange-700">
                <li>Thoughts of hurting yourself or others</li>
                <li>Feeling like life isn't worth living</li>
                <li>Overwhelming anxiety or panic attacks</li>
                <li>Unable to take care of yourself</li>
                <li>Hearing voices or seeing things others don't</li>
              </ul>
            </div>
            
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">Consider reaching out for support if:</h4>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>You're feeling persistently sad or hopeless</li>
                <li>Your daily activities are becoming difficult</li>
                <li>You're using substances to cope</li>
                <li>Your relationships are being affected</li>
                <li>You just need someone to talk to</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;