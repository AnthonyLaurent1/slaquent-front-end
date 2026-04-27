import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext';
import { listRooms, createOrGetRoom } from '../api/chat';
import { listUsers } from '../api/auth';
import { Search, LogOut, MessageSquare, Newspaper } from 'lucide-react';
import clsx from 'clsx';
import './Sidebar.css';

export default function Sidebar({ activeRoom, activeView, onSelectFeed, onSelectRoom }) {
  const { user, logout } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;
    listRooms(user.id).then(setRooms).catch(console.error);
    listUsers().then(setAllUsers).catch(console.error);
  }, [user]);

  const handleSelectContact = async (contact) => {
    if (!user) return;
    try {
      const room = await createOrGetRoom(user.id, contact.id);
      onSelectRoom({ ...room, contact });
    } catch (e) {
      console.error('Error creating/getting room', e);
    }
  };

  const contacts = allUsers
    .filter(u => u.id !== user?.id)
    .map(contact => {
      const room = rooms.find(r => r.userA?.id === contact.id || r.userB?.id === contact.id);
      return {
        contact,
        roomId: room?.id,
        lastMessage: room?.messages?.[0] || null,
        updatedAt: room?.updatedAt || null,
      };
    });

  const filteredContacts = contacts.filter(c => 
    c.contact.username.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => {
    if (a.updatedAt && b.updatedAt) {
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    }

    if (a.updatedAt) return -1;
    if (b.updatedAt) return 1;

    return a.contact.username.localeCompare(b.contact.username);
  });

  if (!user) return null;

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
            aria-label="Rechercher"
          />
        </div>
        <div className="sidebar-view-switch" role="tablist" aria-label="Navigation principale">
          <button
            type="button"
            className={clsx('sidebar-view-button', { active: activeView === 'feed' })}
            onClick={onSelectFeed}
          >
            <Newspaper size={16} />
            <span>Feed</span>
          </button>
          <button
            type="button"
            className={clsx('sidebar-view-button', { active: activeView === 'chat' })}
            onClick={() => activeRoom && onSelectRoom(activeRoom)}
            disabled={!activeRoom}
          >
            <MessageSquare size={16} />
            <span>Messages</span>
          </button>
        </div>
      </div>
      
      <div className="contacts-list">
        {filteredContacts.length === 0 ? (
          <div className="no-contacts">Aucun utilisateur trouvé</div>
        ) : (
          filteredContacts.map((c) => (
            <div 
              key={c.contact.id} 
              className={clsx('contact-item', { 
                active: activeRoom?.contact?.id === c.contact.id,
              })}
              onClick={() => handleSelectContact(c.contact)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSelectContact(c.contact); }}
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

Sidebar.propTypes = {
  activeRoom: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    contact: PropTypes.object,
  }),
  activeView: PropTypes.oneOf(['chat', 'feed']).isRequired,
  onSelectFeed: PropTypes.func.isRequired,
  onSelectRoom: PropTypes.func.isRequired,
};
