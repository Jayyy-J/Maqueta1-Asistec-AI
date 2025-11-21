import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import {
  User, Lock, Mail, Plus, MapPin, Image as ImageIcon,
  Send, Mic, Video, Phone, LogOut, Menu, X, LayoutDashboard,
  MessageSquare, Settings, AlertCircle, ChevronRight
} from 'lucide-react';

// ==========================================
// FIREBASE CONFIGURATION (Placeholder)
// ==========================================
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from 'firebase/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Configuración de Firebase - Reemplazar con datos reales
const firebaseConfig = {
  apiKey: "AIzaSyDummyKey-ReplaceThis",
  authDomain: "agro-tech-saas.firebaseapp.com",
  projectId: "agro-tech-saas",
  storageBucket: "agro-tech-saas.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Inicializar Firebase (Try/Catch para evitar crash si no hay config válida)
let auth;
try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch (error) {
  console.warn("Firebase no configurado correctamente. Usando modo simulación para UI.", error);
}

// ==========================================
// MOCK DATA & UTILS
// ==========================================

// Planes y Límites
const PLANS = {
  FREE: { name: 'Gratuito', limit: 0, price: 0 },
  PREMIUM: { name: 'Premium', limit: 5, price: 29 },
  PRO: { name: 'Pro', limit: 15, price: 99 },
  ORG: { name: 'Organización', limit: 30, price: 299 }
};

// Gemini AI Config (Placeholder)
const GEMINI_API_KEY = "AIzaSyDummyGeminiKey";

// ==========================================
// CONTEXTS
// ==========================================

const AuthContext = createContext(null);
const DataContext = createContext(null);

// ==========================================
// MAIN APP COMPONENT
// ==========================================

export default function App() {
  // Global State
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('auth'); // 'auth', 'dashboard', 'chat'

  // Simulate Auth Persistence
  useEffect(() => {
    // Descomentar para producción con Firebase real
    /*
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) setView('dashboard');
    });
    return unsubscribe;
    */

    // Simulación Local
    const storedUser = localStorage.getItem('agro_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setView('dashboard');
    }
    setLoading(false);
  }, []);

  // ==========================================
// DATA PERSISTENCE (LOCAL MEMORY FOR NOW)
// ==========================================
// NOTA: Para migración a Firestore:
// 1. Reemplazar estos useState con llamadas a collection(db, 'lotes') y collection(db, 'chats')
// 2. Usar useEffect con onSnapshot para tiempo real.

  const [lotes, setLotes] = useState([
    { id: 1, name: 'Lote Norte - Maíz', location: 'Córdoba, ARG', images: 3, status: 'Activo' },
    { id: 2, name: 'Lote Sur - Soja', location: 'Santa Fe, ARG', images: 5, status: 'Alerta' }
  ]);

  const [chats, setChats] = useState([
    { id: 'c1', title: 'Análisis de Suelo Lote 1', date: 'Hoy', messages: [] },
    { id: 'c2', title: 'Consulta Plagas', date: 'Ayer', messages: [] }
  ]);

  const [currentChatId, setCurrentChatId] = useState('c1');

  // Auth Handlers
  const handleLogin = (email, password) => {
    // Simulación
    if (email && password) {
      const fakeUser = { email, uid: '123', plan: 'PREMIUM' };
      setUser(fakeUser);
      localStorage.setItem('agro_user', JSON.stringify(fakeUser));
      setView('dashboard');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('agro_user');
    setView('auth');
  };

  const handleRegister = (email, password) => {
     // Simulación
    handleLogin(email, password);
  };

  if (loading) return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-green-500">Cargando...</div>;

  return (
    <AuthContext.Provider value={{ user, handleLogin, handleLogout, handleRegister }}>
      <DataContext.Provider value={{ lotes, setLotes, chats, setChats, currentChatId, setCurrentChatId }}>
        <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-lime-500/30">
          {user && <Header setView={setView} currentView={view} />}

          <main className={`transition-all duration-500 ${user ? 'pt-20' : ''}`}>
            {!user ? (
              <AuthScreen />
            ) : (
              <>
                {view === 'dashboard' && <Dashboard />}
                {view === 'chat' && <ChatInterface />}
              </>
            )}
          </main>
        </div>
      </DataContext.Provider>
    </AuthContext.Provider>
  );
}

// ==========================================
// COMPONENTS: LAYOUT
// ==========================================

function Header({ setView, currentView }) {
  const { user, handleLogout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/5 backdrop-blur-lg border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={() => setView('dashboard')}>
            <div className="w-8 h-8 bg-gradient-to-tr from-lime-400 to-green-600 rounded-lg flex items-center justify-center mr-3 shadow-lg shadow-green-900/50">
              <LayoutDashboard size={18} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">
              Agro<span className="text-lime-400">Tech</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-8">
            <NavButton active={currentView === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard size={18} />}>
              Dashboard
            </NavButton>
            <NavButton active={currentView === 'chat'} onClick={() => setView('chat')} icon={<MessageSquare size={18} />}>
              Asistente IA
            </NavButton>
          </nav>

          {/* User Profile */}
          <div className="hidden md:flex items-center space-x-4">
            <span className="text-sm text-gray-400">{user.email}</span>
            <span className="px-2 py-1 bg-green-900/50 border border-green-700/50 text-green-400 text-xs rounded-full">
              {user.plan}
            </span>
            <button onClick={handleLogout} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <LogOut size={18} className="text-gray-400 hover:text-white" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-300 hover:text-white">
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-gray-900 border-b border-white/10">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <MobileNavButton active={currentView === 'dashboard'} onClick={() => { setView('dashboard'); setMenuOpen(false); }}>
              Dashboard
            </MobileNavButton>
            <MobileNavButton active={currentView === 'chat'} onClick={() => { setView('chat'); setMenuOpen(false); }}>
              Asistente IA
            </MobileNavButton>
            <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-gray-300 hover:text-white block rounded-md text-base font-medium">
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

function NavButton({ children, active, onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-300 ${
        active
          ? 'bg-lime-400/10 text-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.1)]'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

function MobileNavButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium ${
        active ? 'bg-gray-800 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

// ==========================================
// COMPONENTS: AUTH
// ==========================================

function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const { handleLogin, handleRegister } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) handleLogin(email, password);
    else handleRegister(email, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-900/20 via-gray-950 to-gray-950">
      <div className="max-w-md w-full space-y-8 bg-white/5 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-gradient-to-tr from-lime-400 to-green-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-green-500/20">
            <LayoutDashboard size={24} className="text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-white">
            {isLogin ? 'Bienvenido de nuevo' : 'Crea tu cuenta'}
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Gestión inteligente para el agro moderno
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-xl bg-gray-900/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all"
                placeholder="Correo electrónico"
              />
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-500" />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-xl bg-gray-900/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent transition-all"
                placeholder="Contraseña"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-gray-900 bg-lime-400 hover:bg-lime-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-lime-500 transition-all duration-300 shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_30px_rgba(163,230,53,0.5)]"
            >
              {isLogin ? 'Iniciar Sesión' : 'Registrarse'}
            </button>
          </div>
        </form>

        <div className="text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-medium text-lime-400 hover:text-lime-300 transition-colors"
          >
            {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTS: DASHBOARD
// ==========================================

function Dashboard() {
  const { lotes, setLotes } = useContext(DataContext);
  const { user } = useContext(AuthContext);
  const [showAddModal, setShowAddModal] = useState(false);

  const planLimit = PLANS[user.plan]?.limit || 0;
  const canAdd = lotes.length < planLimit || user.plan === 'ORG';

  const handleAddLote = (newLote) => {
    setLotes([...lotes, { ...newLote, id: Date.now(), images: 0, status: 'Nuevo' }]);
    setShowAddModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-white">Mis Lotes</h1>
          <p className="text-gray-400 mt-1">Gestiona tus terrenos y monitorea su estado.</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-4">
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Plan {user.plan}</p>
            <p className={`text-sm font-medium ${!canAdd ? 'text-red-400' : 'text-lime-400'}`}>
              {lotes.length} / {planLimit === 0 ? '∞' : planLimit} Lotes
            </p>
          </div>
          <button
            onClick={() => canAdd ? setShowAddModal(true) : alert('Límite del plan alcanzado.')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full font-medium transition-all ${
              canAdd
              ? 'bg-lime-500 hover:bg-lime-400 text-gray-900 shadow-lg shadow-lime-500/20'
              : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Plus size={20} />
            <span>Nuevo Lote</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lotes.map((lote) => (
          <LoteCard key={lote.id} lote={lote} />
        ))}

        {/* Empty State if needed */}
        {lotes.length === 0 && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-800 rounded-3xl">
            <MapPin size={48} className="mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-300">No hay lotes registrados</h3>
            <p className="text-gray-500 mt-2">Comienza agregando tu primer lote para análisis.</p>
          </div>
        )}
      </div>

      {showAddModal && <AddLoteModal onClose={() => setShowAddModal(false)} onAdd={handleAddLote} />}
    </div>
  );
}

function LoteCard({ lote }) {
  return (
    <div className="group bg-gray-900 border border-white/5 hover:border-lime-500/30 rounded-2xl p-5 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:-translate-y-1 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <MapPin size={80} />
      </div>

      <div className="flex justify-between items-start mb-4">
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
          lote.status === 'Activo' ? 'bg-green-900/50 text-green-400 border border-green-800' :
          lote.status === 'Alerta' ? 'bg-yellow-900/50 text-yellow-400 border border-yellow-800' :
          'bg-gray-800 text-gray-400'
        }`}>
          {lote.status}
        </div>
        <button className="text-gray-500 hover:text-white transition-colors">
          <Settings size={18} />
        </button>
      </div>

      <h3 className="text-xl font-bold text-white mb-1">{lote.name}</h3>
      <div className="flex items-center text-gray-400 text-sm mb-6">
        <MapPin size={14} className="mr-1" />
        {lote.location}
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Imágenes satelitales</span>
          <span className="text-white">{lote.images}/5</span>
        </div>
        {/* Placeholder images */}
        <div className="flex space-x-2 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center border ${
              i < lote.images ? 'bg-gray-800 border-gray-700' : 'bg-transparent border-dashed border-gray-800'
            }`}>
              {i < lote.images ? <ImageIcon size={14} className="text-gray-400" /> : <Plus size={14} className="text-gray-700" />}
            </div>
          ))}
        </div>
      </div>

      <button className="w-full mt-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium text-lime-400 transition-colors flex items-center justify-center group-hover:bg-lime-400/10">
        Ver Detalles <ChevronRight size={16} className="ml-1" />
      </button>
    </div>
  );
}

function AddLoteModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-xl font-bold text-white mb-4">Agregar Nuevo Lote</h3>
        <input
          className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white mb-3 focus:border-lime-500 focus:ring-1 focus:ring-lime-500 outline-none"
          placeholder="Nombre del Lote (Ej: Maíz Norte)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white mb-6 focus:border-lime-500 focus:ring-1 focus:ring-lime-500 outline-none"
          placeholder="Ubicación"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <div className="flex space-x-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
            Cancelar
          </button>
          <button
            onClick={() => { if(name && location) onAdd({ name, location }); }}
            className="flex-1 py-3 rounded-xl bg-lime-500 hover:bg-lime-400 text-gray-900 font-bold transition-colors"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTS: CHAT (ChatGPT v4.5 Style)
// ==========================================

function ChatInterface() {
  const { chats, setChats, currentChatId, setCurrentChatId, lotes } = useContext(DataContext);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const currentChat = chats.find(c => c.id === currentChatId) || chats[0];
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [currentChat?.messages]);

  // AI Integration
  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessage = { role: 'user', content: input, id: Date.now() };

    // Update local state immediately
    const updatedChats = chats.map(c => {
      if (c.id === currentChatId) {
        return { ...c, messages: [...c.messages, newMessage] };
      }
      return c;
    });
    setChats(updatedChats);
    setInput('');
    setIsTyping(true);

    try {
      // 1. Prepare Context (Grounding)
      const context = `
        Eres un experto asistente agronómico.
        Datos de los lotes del usuario: ${JSON.stringify(lotes.map(l => ({ name: l.name, location: l.location, status: l.status })))}.
        Responde de manera concisa, profesional y útil para el productor agropecuario.
      `;

      // 2. Call Gemini (Real Implementation Code)
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });

      // Construct prompt history
      // Note: In a real app, we'd format previous messages correctly for the API
      const prompt = `${context}\n\nUsuario: ${input}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // 3. Add AI Response
      const aiMessage = { role: 'assistant', content: text, id: Date.now() + 1 };

      setChats(prevChats => prevChats.map(c => {
        if (c.id === currentChatId) {
          return { ...c, messages: [...c.messages, aiMessage] };
        }
        return c;
      }));

    } catch (error) {
      console.error("Error Gemini:", error);
      const errorMessage = { role: 'assistant', content: "Lo siento, hubo un error al conectar con la IA. Verifica tu API Key.", id: Date.now() + 1 };
      setChats(prevChats => prevChats.map(c => {
        if (c.id === currentChatId) {
          return { ...c, messages: [...c.messages, errorMessage] };
        }
        return c;
      }));
    } finally {
      setIsTyping(false);
    }
  };

  const createNewChat = () => {
    const newChat = { id: `c${Date.now()}`, title: 'Nueva Consulta', date: 'Hoy', messages: [] };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
  };

  return (
    <div className="flex h-[calc(100vh-5rem)] overflow-hidden">
      {/* Sidebar - History */}
      <aside className="hidden md:flex flex-col w-72 bg-gray-900 border-r border-white/5">
        <div className="p-4">
          <button
            onClick={createNewChat}
            className="w-full flex items-center justify-between px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl border border-white/5 transition-all group"
          >
            <span className="flex items-center gap-2 font-medium"><Plus size={18} /> Nuevo Chat</span>
            <MessageSquare size={16} className="text-gray-500 group-hover:text-lime-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
          {chats.map(chat => (
            <button
              key={chat.id}
              onClick={() => setCurrentChatId(chat.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors truncate ${
                chat.id === currentChatId
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              }`}
            >
              {chat.title}
            </button>
          ))}
        </div>

        {/* User Mini Profile in Sidebar */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer">
            <div className="w-8 h-8 bg-lime-500 rounded-full flex items-center justify-center text-gray-900 font-bold">
              U
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">Usuario</p>
              <p className="text-xs text-gray-500">Configuración</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <section className="flex-1 flex flex-col relative bg-gray-950">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 pb-32 custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-6">
            {currentChat?.messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center mt-20 opacity-50">
                <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
                  <MessageSquare size={32} className="text-lime-400" />
                </div>
                <h3 className="text-xl font-medium text-white">¿En qué puedo ayudarte hoy?</h3>
                <p className="text-gray-400 max-w-md mt-2">
                  Analiza tus lotes, consulta sobre plagas o clima con la potencia de Gemini AI.
                </p>
              </div>
            ) : (
              currentChat?.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] sm:max-w-[75%] p-4 shadow-lg ${
                    msg.role === 'user'
                      ? 'bg-lime-600 text-white rounded-2xl rounded-br-none'
                      : 'bg-gray-800 text-gray-100 rounded-2xl rounded-tl-none border border-white/5'
                  }`}>
                    <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))
            )}
            {isTyping && (
               <div className="flex justify-start">
                 <div className="bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-white/5 flex space-x-2 items-center">
                   <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                   <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                   <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Floating Input Area (Glassmorphism) */}
        <div className="absolute bottom-6 left-0 right-0 px-4 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-2 shadow-2xl flex items-end gap-2 relative">

              {/* Advanced Actions */}
              <button className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                <Plus size={20} />
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                   if(e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     handleSend();
                   }
                }}
                placeholder="Escribe un mensaje..."
                className="flex-1 bg-transparent border-0 text-white placeholder-gray-400 focus:ring-0 resize-none py-3 max-h-32 custom-scrollbar"
                rows={1}
                style={{ minHeight: '48px' }}
              />

              {/* Right Actions */}
              <div className="flex items-center gap-1 pb-1">
                 <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:block">
                   <Mic size={20} />
                 </button>
                 <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:block">
                   <ImageIcon size={20} />
                 </button>
                 <button
                   onClick={handleSend}
                   disabled={!input.trim() && !isTyping}
                   className={`p-3 rounded-full transition-all duration-300 ${
                     input.trim()
                       ? 'bg-lime-500 text-gray-900 hover:bg-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.4)]'
                       : 'bg-gray-700 text-gray-500'
                   }`}
                 >
                   <Send size={20} />
                 </button>
              </div>
            </div>
            <div className="text-center mt-2">
              <p className="text-[10px] text-gray-500">AgroTech AI puede cometer errores. Verifica la información importante.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
