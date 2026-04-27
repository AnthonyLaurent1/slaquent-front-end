import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { listFeed } from '../../api/feed';
import './FeedWindow.css';

export default function FeedWindow() {
	const [messages, setMessages] = useState([]);

	const { user } = useAuth();

	useEffect(() => {
		let mounted = true;
		listFeed()
			.then((data) => {
				if (!mounted) return;
				setMessages(data || []);
			})
			.catch((err) => {
				console.error('Failed to load feed:', err);
			});

		return () => {
			mounted = false;
		};
	}, []);

	const formatTimestamp = (value) => {
		if (!value) return '';

		const date = new Date(value);
		const now = new Date();
		const isToday = date.toDateString() === now.toDateString();

		return new Intl.DateTimeFormat('fr-FR', {
			hour: '2-digit',
			minute: '2-digit',
			...(isToday ? {} : { day: '2-digit', month: 'short' }),
		}).format(date);
	};

	return (
		<div className="feed-window-container">
			<div className="feed-hero">
				<div className="feed-hero-copy">
					<span className="feed-eyebrow">Vue publique</span>
					<h2>Feed communautaire</h2>
					<p className="feed-subtitle">Retrouve les messages récents sans quitter l’espace de discussion.</p>
				</div>
				<div className="feed-count-card">
					<span className="feed-count-value">{messages.length}</span>
					<span className="feed-count-label">messages</span>
				</div>
			</div>

			<div className="feed-messages">
				{messages.length === 0 ? (
					<div className="feed-empty-state">
						<h3>Aucun message public</h3>
						<p>Le feed apparaîtra ici dès qu’un utilisateur publiera un message.</p>
					</div>
				) : (
					messages.map((msg) => {
						const isMine = msg.senderId === user?.id;
						const username = isMine ? 'Vous' : msg?.sender?.username || 'Anonyme';

						return (
							<article key={msg.id} className="feed-card">
								<div className="feed-card-header">
									<div className="feed-author">
										<div className="feed-author-avatar">{username.charAt(0).toUpperCase()}</div>
										<div className="feed-author-text">
											<strong>{username}</strong>
											<span>{isMine ? 'Votre publication' : 'Membre de la communauté'}</span>
										</div>
									</div>
									<time className="feed-timestamp" dateTime={msg.createdAt}>
										{formatTimestamp(msg.createdAt)}
									</time>
								</div>
								<p className="feed-card-content">{msg.content}</p>
							</article>
						);
					})
				)}
			</div>
		</div>
	);
}
