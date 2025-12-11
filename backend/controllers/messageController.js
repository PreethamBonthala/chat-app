import prisma from "../lib/prisma.js";


export const getMessages = async (req, res) => {
  try {
    const selectedUserId = Number(req.params.selectedUserId);
    const me = Number(req.query.me); // We pass ?me=ID in future

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: me, receiverId: selectedUserId },
          { senderId: selectedUserId, receiverId: me },
        ],
      },
      orderBy: { timestamp: "asc" },
    });

    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
