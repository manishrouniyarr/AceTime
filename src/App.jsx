import React, { useState, useRef, useEffect } from 'react';
import { Video, VideoOff, Mic, MicOff, Phone, MessageSquare, Sparkles, Download, Copy } from 'lucide-react';

export default function AceTime() {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [aiNotes, setAiNotes] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  useEffect(() => {
    if (isCallActive && isRecording) {
      const interval = setInterval(() => {
        const sampleNotes = [
          "📝 Discussion about project timeline started",
          "💡 Key point: Q1 deliverables mentioned",
          "✅ Action item: Schedule follow-up meeting",
          "🎯 Decision: Use agile methodology",
          "📊 Budget allocation discussed"
        ];
        setAiNotes(prev => [...prev, {
          text: sampleNotes[Math.floor(Math.random() * sampleNotes.length)],
          timestamp: new Date().toLocaleTimeString()
        }]);
      }, 8000);
      
      return () => clearInterval(interval);
    }
  }, [isCallActive, isRecording]);

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      localStreamRef.current = stream;
      setIsCallActive(true);
      setIsRecording(true);
      
      setMessages([{
        type: 'system',
        text: 'Call started - AI recording enabled',
        timestamp: new Date().toLocaleTimeString()
      }]);
    } catch (err) {
      alert('Unable to access camera/microphone. Please grant permissions.');
      console.error(err);
    }
  };

  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsCallActive(false);
    setIsRecording(false);
    
    setMessages(prev => [...prev, {
      type: 'system',
      text: 'Call ended - Recording saved',
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoOff(!isVideoOff);
    }
  };

  const sendMessage = () => {
    if (inputMessage.trim()) {
      setMessages(prev => [...prev, {
        type: 'user',
        text: inputMessage,
        timestamp: new Date().toLocaleTimeString()
      }]);
      
      setTimeout(() => {
        setMessages(prev => [...prev, {
          type: 'ai',
          text: `AI Assistant: I've noted that. ${inputMessage.includes('?') ? 'Let me help with that.' : 'Understood.'}`,
          timestamp: new Date().toLocaleTimeString()
        }]);
      }, 1000);
      
      setInputMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const downloadNotes = () => {
    const notesText = aiNotes.map(note => `${note.timestamp}: ${note.text}`).join('\n');
    const blob = new Blob([notesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acetime-notes-${new Date().toISOString()}.txt`;
    a.click();
  };

  const copyNotes = () => {
    const notesText = aiNotes.map(note => `${note.timestamp}: ${note.text}`).join('\n');
    navigator.clipboard.writeText(notesText);
    alert('Notes copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <header className="bg-black bg-opacity-30 backdrop-blur-md border-b border-white border-opacity-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Video className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">AceTime</h1>
                <p className="text-xs text-purple-300">AI-Powered Video Chat</p>
              </div>
            </div>
            
            {isRecording && (
              <div className="flex items-center space-x-2 bg-red-500 bg-opacity-20 px-4 py-2 rounded-lg border border-red-500 border-opacity-50">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-semibold">Recording</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-black bg-opacity-40 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-10 shadow-2xl">
              <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden">
                <video 
                  ref={localVideoRef}
                  autoPlay 
                  muted 
                  playsInline
                  className="w-full h-full object-cover"
                />
                {!isCallActive && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="text-center">
                      <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Video className="text-white" size={48} />
                      </div>
                      <h3 className="text-white text-2xl font-semibold mb-2">Ready to connect</h3>
                      <p className="text-gray-300">Click Start Call to begin</p>
                    </div>
                  </div>
                )}
                
                {isCallActive && (
                  <div className="absolute bottom-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-white border-opacity-30 shadow-lg">
                    <video 
                      ref={remoteVideoRef}
                      autoPlay 
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-center items-center space-x-4 mt-6">
                {!isCallActive ? (
                  <button
                    onClick={startCall}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-8 py-3 rounded-full flex items-center space-x-2 shadow-lg transition-all transform hover:scale-105"
                  >
                    <Phone size={20} />
                    <span className="font-semibold">Start Call</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={toggleMute}
                      className={`${isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-700 hover:bg-gray-600'} text-white p-4 rounded-full transition-all shadow-lg`}
                    >
                      {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    
                    <button
                      onClick={toggleVideo}
                      className={`${isVideoOff ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-700 hover:bg-gray-600'} text-white p-4 rounded-full transition-all shadow-lg`}
                    >
                      {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
                    </button>
                    
                    <button
                      onClick={endCall}
                      className="bg-red-500 hover:bg-red-600 text-white px-6 py-4 rounded-full flex items-center space-x-2 shadow-lg transition-all"
                    >
                      <Phone size={24} className="rotate-135" />
                      <span className="font-semibold">End Call</span>
                    </button>
                    
                    <button
                      onClick={() => setShowChat(!showChat)}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-full transition-all shadow-lg"
                    >
                      <MessageSquare size={24} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="bg-black bg-opacity-40 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-10 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Sparkles className="text-yellow-400" size={24} />
                  <h3 className="text-xl font-semibold text-white">AI Notes</h3>
                </div>
                {aiNotes.length > 0 && (
                  <div className="flex space-x-2">
                    <button
                      onClick={copyNotes}
                      className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded-lg transition-all"
                      title="Copy notes"
                    >
                      <Copy size={18} />
                    </button>
                    <button
                      onClick={downloadNotes}
                      className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-all"
                      title="Download notes"
                    >
                      <Download size={18} />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {aiNotes.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">AI notes will appear here during your call</p>
                  </div>
                ) : (
                  aiNotes.map((note, idx) => (
                    <div key={idx} className="bg-white bg-opacity-5 p-4 rounded-lg border border-white border-opacity-10">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-purple-300 font-semibold">{note.timestamp}</span>
                      </div>
                      <p className="text-white text-sm">{note.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-black bg-opacity-40 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-10 shadow-2xl h-full flex flex-col">
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                <MessageSquare className="text-blue-400" size={24} />
                <span>Chat & AI Assistant</span>
              </h3>
              
              <div className="flex-1 space-y-3 overflow-y-auto mb-4 pr-2">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="text-gray-600 mx-auto mb-3" size={48} />
                    <p className="text-gray-400">Start chatting or ask AI for help</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg ${
                        msg.type === 'user'
                          ? 'bg-blue-500 bg-opacity-30 ml-8'
                          : msg.type === 'ai'
                          ? 'bg-purple-500 bg-opacity-30 mr-8'
                          : 'bg-gray-700 bg-opacity-30 text-center'
                      }`}
                    >
                      <p className="text-white text-sm">{msg.text}</p>
                      <span className="text-xs text-gray-300 mt-1 block">{msg.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
              
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message or ask AI..."
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={sendMessage}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-all font-semibold"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}