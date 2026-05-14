import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, Clock, Video, FileText, CheckCircle, XCircle, MoreVertical, ExternalLink, Trash2 } from 'lucide-react';

const Sessions = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await api.get('/sessions');
        setSessions(res.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchSessions();
  }, []);

  const updateSessionStatus = async (id, status) => {
    try {
      const res = await api.put(`/sessions/${id}`, { status });
      setSessions(prev => prev.map(s => s._id === id ? { ...s, status: res.data.status } : s));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this session record?')) return;
    try {
      await api.delete(`/sessions/${id}`);
      setSessions(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading sessions...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="w-8 h-8 text-primary-500" />
        <div>
          <h1 className="text-3xl font-bold">Learning Sessions</h1>
          <p className="text-gray-400 text-sm">Review your upcoming and completed skill exchanges</p>
        </div>
      </div>

      {sessions.length > 0 ? (
        <div className="grid gap-6">
          {sessions.map(session => {
            const isTeacher = session.teacher._id === user?._id;
            const partner = isTeacher ? session.learner : session.teacher;

            return (
              <div key={session._id} className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-start md:items-center hover:border-primary-500/30 transition-all duration-300 group">
                <div className="flex items-center gap-4 flex-grow">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 flex items-center justify-center shrink-0 overflow-hidden shadow-inner group-hover:border-primary-500/50 transition-colors">
                    {partner.profilePic ? (
                      <img src={partner.profilePic} alt={partner.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-primary-500">{partner.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-grow">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl font-bold text-white truncate">
                        {session.skill}
                      </h3>
                      <span className={`text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-md ${isTeacher ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                          {isTeacher ? 'Teaching' : 'Learning'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-sm text-gray-400 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary-400" /> {formatDate(session.scheduledAt)}
                      </p>
                      <p className="text-sm text-gray-400 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-primary-400" /> {session.totalDays || 1} Days scheduled
                      </p>
                      <p className="text-sm text-gray-400">
                        with <span className="text-white font-medium">{partner.name}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                       <span className={`text-xs font-semibold flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                         session.status === 'scheduled' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                         session.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                         'bg-red-500/10 text-red-400 border-red-500/20'
                       }`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${
                             session.status === 'scheduled' ? 'bg-yellow-400 animate-pulse' : 
                             session.status === 'completed' ? 'bg-green-400' : 
                             'bg-red-400'
                          }`} />
                          {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                       </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full md:w-auto md:ml-4">
                  {session.status === 'scheduled' && (
                    <button 
                      onClick={() => navigate(`/session/${session._id}/call`)}
                      className="btn-primary px-5 flex items-center gap-2 text-sm"
                    >
                      <Video className="w-4 h-4" /> Start In-App Call
                    </button>
                  )}
                  {session.status === 'scheduled' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateSessionStatus(session._id, 'completed')} className="bg-green-500/10 hover:bg-green-500/20 text-green-400 p-2.5 rounded-xl transition-colors border border-green-500/20" title="Mark as Complete">
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button onClick={() => updateSessionStatus(session._id, 'cancelled')} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2.5 rounded-xl transition-colors border border-red-500/20" title="Cancel Session">
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                  {(session.status === 'completed' || session.status === 'cancelled') && (
                    <button 
                      onClick={() => deleteSession(session._id)}
                      className="p-2.5 bg-slate-800 hover:bg-red-500/10 text-gray-500 hover:text-red-400 rounded-xl border border-slate-700 transition-all shadow-sm"
                      title="Delete Record"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500 bg-slate-800/20 rounded-2xl border border-dashed border-slate-700">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <p className="text-lg">No sessions scheduled yet.</p>
          <p className="text-sm mt-1 text-gray-600">Accept a skill request and schedule a meeting to see it here.</p>
        </div>
      )}
    </div>
  );
};

export default Sessions;
