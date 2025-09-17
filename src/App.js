import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users, Calendar, BarChart3, Target } from 'lucide-react';

const PortfolioTracker = () => {
  const [friends, setFriends] = useState([]);
  
  const [portfolioData, setPortfolioData] = useState([]);

  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    friend: '',
    percentage: ''
  });

  const [newFriend, setNewFriend] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#f97316', '#06b6d4', '#84cc16'];

  const addFriend = () => {
    if (newFriend.trim()) {
      const newFriendObj = {
        id: friends.length + 1,
        name: newFriend.trim(),
        color: colors[friends.length % colors.length]
      };
      setFriends([...friends, newFriendObj]);
      setNewFriend('');
    }
  };

  const addEntry = () => {
    if (newEntry.percentage !== '') {
      const existingEntry = portfolioData.find(entry => entry.date === newEntry.date);
      if (existingEntry) {
        const updatedData = portfolioData.map(entry =>
          entry.date === newEntry.date
            ? { ...entry, [newEntry.friend]: parseFloat(newEntry.percentage) }
            : entry
        );
        setPortfolioData(updatedData);
      } else {
        const newDataEntry = {
          date: newEntry.date,
          [newEntry.friend]: parseFloat(newEntry.percentage)
        };
        setPortfolioData([...portfolioData, newDataEntry].sort((a, b) => new Date(a.date) - new Date(b.date)));
      }
      setNewEntry({ ...newEntry, percentage: '' });
    }
  };

  const analytics = useMemo(() => {
    const friendStats = friends.map(friend => {
      const values = portfolioData
        .map(entry => entry[friend.name])
        .filter(val => val !== undefined);
      
      if (values.length === 0) return { name: friend.name, color: friend.color, avg: 0, total: 0, wins: 0, losses: 0, volatility: 0 };

      const total = values.reduce((sum, val) => sum + val, 0);
      const avg = total / values.length;
      const wins = values.filter(val => val > 0).length;
      const losses = values.filter(val => val < 0).length;
      const variance = values.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / values.length;
      const volatility = Math.sqrt(variance);

      return {
        name: friend.name,
        color: friend.color,
        avg: parseFloat(avg.toFixed(2)),
        total: parseFloat(total.toFixed(2)),
        wins,
        losses,
        volatility: parseFloat(volatility.toFixed(2))
      };
    });

    const cumulativeData = portfolioData.map(entry => {
      const cumulative = { date: entry.date };
      friends.forEach(friend => {
        const previousEntries = portfolioData
          .filter(e => new Date(e.date) <= new Date(entry.date))
          .map(e => e[friend.name])
          .filter(val => val !== undefined);
        
        cumulative[friend.name] = parseFloat(
          previousEntries.reduce((sum, val) => sum + val, 0).toFixed(2)
        );
      });
      return cumulative;
    });

    return { friendStats, cumulativeData };
  }, [portfolioData, friends]);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{formatDate(label)}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: {entry.value}%
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Portfolio Performance Tracker</h1>
          <p className="text-gray-600">Track and analyze daily portfolio performance across your friend group</p>
        </div>

        {/* Input Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Calendar className="mr-2" size={20} />
              Add Daily Performance
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={newEntry.date}
                  onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Friend</label>
                {friends.length > 0 ? (
                  <select
                    value={newEntry.friend}
                    onChange={(e) => setNewEntry({ ...newEntry, friend: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select a friend</option>
                    {friends.map(friend => (
                      <option key={friend.id} value={friend.name}>{friend.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full p-2 border border-gray-200 rounded-md bg-gray-50 text-gray-500 text-center">
                    Add friends first to start tracking
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Daily Change (%)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g., 2.5 or -1.3"
                  value={newEntry.percentage}
                  onChange={(e) => setNewEntry({ ...newEntry, percentage: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={addEntry}
                disabled={!newEntry.friend || newEntry.percentage === ''}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Add Entry
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Users className="mr-2" size={20} />
              Add Friend
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Friend Name</label>
                <input
                  type="text"
                  placeholder="Enter friend's name"
                  value={newFriend}
                  onChange={(e) => setNewFriend(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                onClick={addFriend}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
              >
                Add Friend
              </button>
            </div>
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">Current Friends:</p>
              {friends.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {friends.map(friend => (
                    <span
                      key={friend.id}
                      className="px-3 py-1 rounded-full text-sm font-medium text-white"
                      style={{ backgroundColor: friend.color }}
                    >
                      {friend.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm italic">No friends added yet. Add your first friend to get started!</p>
              )}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="border-b">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview', icon: BarChart3 },
                { id: 'cumulative', name: 'Cumulative', icon: TrendingUp },
                { id: 'analytics', name: 'Analytics', icon: Target }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="mr-2" size={16} />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {friends.length === 0 ? (
              <div className="text-center py-12">
                <Users size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-600 mb-2">No Friends Added Yet</h3>
                <p className="text-gray-500">Add your friends above to start tracking portfolio performance together!</p>
              </div>
            ) : portfolioData.length === 0 ? (
              <div className="text-center py-12">
                <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-600 mb-2">No Data Entered Yet</h3>
                <p className="text-gray-500">Start adding daily portfolio percentages to see analytics and charts!</p>
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Daily Performance Overview</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={portfolioData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDate} />
                        <YAxis tickFormatter={(value) => `${value}%`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        {friends.map(friend => (
                          <Line
                            key={friend.id}
                            type="monotone"
                            dataKey={friend.name}
                            stroke={friend.color}
                            strokeWidth={2}
                            dot={{ r: 4 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {activeTab === 'cumulative' && (
                  <div>
                    <h3 className="text-xl font-semibold mb-4">Cumulative Performance</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={analytics.cumulativeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={formatDate} />
                        <YAxis tickFormatter={(value) => `${value}%`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        {friends.map(friend => (
                          <Line
                            key={friend.id}
                            type="monotone"
                            dataKey={friend.name}
                            stroke={friend.color}
                            strokeWidth={3}
                            dot={{ r: 4 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {activeTab === 'analytics' && (
                  <div className="space-y-6">
                    <div className="grid lg:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-xl font-semibold mb-4">Average Daily Performance</h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={analytics.friendStats}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={(value) => `${value}%`} />
                            <Tooltip formatter={(value) => [`${value}%`, 'Avg Daily %']} />
                            <Bar dataKey="avg" fill="#3b82f6" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div>
                        <h3 className="text-xl font-semibold mb-4">Total Performance</h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={analytics.friendStats}
                              cx="50%"
                              cy="50%"
                              outerRadius={100}
                              dataKey="total"
                              label={({ name, value }) => `${name}: ${value}%`}
                            >
                              {analytics.friendStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value}%`, 'Total %']} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold mb-4">Performance Statistics</h3>
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {analytics.friendStats.map(stat => (
                          <div key={stat.name} className="bg-white rounded-lg p-4 border">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium" style={{ color: stat.color }}>{stat.name}</h4>
                              {stat.total > 0 ? 
                                <TrendingUp className="text-green-500" size={16} /> : 
                                <TrendingDown className="text-red-500" size={16} />
                              }
                            </div>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Avg Daily:</span>
                                <span className={stat.avg > 0 ? 'text-green-600' : 'text-red-600'}>
                                  {stat.avg}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Total:</span>
                                <span className={stat.total > 0 ? 'text-green-600' : 'text-red-600'}>
                                  {stat.total}%
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Win Days:</span>
                                <span className="text-green-600">{stat.wins}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Loss Days:</span>
                                <span className="text-red-600">{stat.losses}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Volatility:</span>
                                <span className="text-gray-800">{stat.volatility}%</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioTracker;