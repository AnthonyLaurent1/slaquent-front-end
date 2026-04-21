import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listRooms } from '../api/chat';
import { listUsers } from '../api/auth';
import { Search, LogOut, MessageSquareText } from 'lucide-react';
import { createOrGetRoom } from '../api/chat';
import clsx from 'clsx';
import './Sidebar.css';

export default function Sidebar({ activeRoom, onSelectRoom }) {
  const { user, logout } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [search, setSearch] = useState('');
  
  useEffect(() => {
    if (user) {
      listRooms(user.id).then(setRooms).catch(console.error);
      listUsers().then(setAllUsers).catch(console.error);
    }
  }, [user]);

  const handleSelectContact = async (contact) => {
    try {
      const room = await createOrGetRoom(user.id, contact.id);
      onSelectRoom({ ...room, contact });
    } catch (e) {
      console.error('Error creating/getting room', e);
    }
  };

  const contacts = allUsers
    .filter(u => u.id !== user.id)
    .map(contact => {
      const room = rooms.find(r => r.userA?.id === contact.id || r.userB?.id === contact.id);
      return {
        contact,
        roomId: room?.id,
        lastMessage: room?.messages?.[0] || null,
        updatedAt: room?.updatedAt || null
      };
    });

  const filteredContacts = contacts.filter(c => 
    c.contact.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="sidebar-container">
      <div className="sidebar-header">
        <div className="user-profile">
          <div className="avatar">{user.username.charAt(0).toUpperCase()}</div>
          <span className="username">{user.username}</span>
          <button className="logout-btn" onClick={logout} title="Déconnexion">
            <LogOut size={18} />
          </button>
        </div>
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Rechercher..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="contacts-list">
        {filteredContacts.length === 0 ? (
          <div className="no-contacts">Aucun utilisateur trouvé</div>
        ) : (
          filteredContacts.map(c => (
            <div 
              key={c.contact.id} 
              className={clsx('contact-item', { 
                'active': activeRoom?.contact?.id === c.contact.id 
              })}
              onClick={() => handleSelectContact(c.contact)}
            >
              <div className="avatar-small">{c.contact.username.charAt(0).toUpperCase()}</div>
              <div className="contact-info">
                <div className="contact-name">{c.contact.username}</div>
                {c.lastMessage && (
                  <div className="last-message">
                    {c.lastMessage.content}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
