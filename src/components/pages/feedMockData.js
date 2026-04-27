const now = Date.now();

const mockMessages = [
  {
    id: 'm1',
    content: "Bonjour tout le monde ! Voici un message public.",
    createdAt: new Date(now - 1000 * 60 * 60).toISOString(),
    sender: { id: 'u1', username: 'Alice' },
  },
  {
    id: 'm2',
    content: 'Nouveau post sur le canal public — dites bonjour 👋',
    createdAt: new Date(now - 1000 * 60 * 30).toISOString(),
    sender: { id: 'u2', username: 'Bob' },
  },
  {
    id: 'm3',
    content: 'Quelqu’un a testé la dernière version ?',
    createdAt: new Date(now - 1000 * 60 * 5).toISOString(),
    sender: { id: 'u3', username: 'Charlie' },
  },
  {
    id: 'm4',
    content: "J'aime ce projet — bravo à tous !",
    createdAt: new Date(now - 1000 * 60 * 2).toISOString(),
    sender: { id: 'u4', username: 'Dana' },
  },
];

export default mockMessages;
