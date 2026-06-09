const prisma = require('../prisma');

exports.getAllTables = async (req, res) => {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { number: 'asc' }
    });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTable = async (req, res) => {
  try {
    const { number, status } = req.body;
    
    // Check if table already exists
    const existing = await prisma.table.findUnique({
      where: { number: parseInt(number) }
    });
    if (existing) {
      return res.status(400).json({ error: `Meja nomor ${number} sudah ada.` });
    }

    const table = await prisma.table.create({
      data: {
        number: parseInt(number),
        qrCode: `TBL-${number}`,
        status: status || 'AVAILABLE'
      }
    });
    res.status(201).json(table);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTable = async (req, res) => {
  try {
    const { id } = req.params;
    const { number, status } = req.body;

    const data = {};
    if (number !== undefined) {
      data.number = parseInt(number);
      data.qrCode = `TBL-${number}`;
    }
    if (status !== undefined) {
      data.status = status;
    }

    // Check if duplicate table number
    if (number !== undefined) {
      const duplicate = await prisma.table.findFirst({
        where: {
          number: parseInt(number),
          NOT: { id: parseInt(id) }
        }
      });
      if (duplicate) {
        return res.status(400).json({ error: `Meja nomor ${number} sudah digunakan.` });
      }
    }

    const table = await prisma.table.update({
      where: { id: parseInt(id) },
      data
    });
    res.json(table);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTable = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.table.delete({
      where: { id: parseInt(id) }
    });
    res.json({ message: 'Meja berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
