const prisma = require('../prisma');

exports.getAllMenus = async (req, res) => {
  try {
    const menus = await prisma.menu.findMany({
      where: { isDeleted: false },
      include: { category: true }
    });
    res.json(menus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createMenu = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId, isAvailable, isBestSeller } = req.body;

    // Validasi field wajib
    if (!name || !price || !categoryId) {
      return res.status(400).json({ error: 'Nama, harga, dan kategori wajib diisi.' });
    }

    // Parse boolean dari FormData string
    const parseBool = (val) => val === true || val === 'true' || val === '1';

    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const menu = await prisma.menu.create({
      data: {
        name: name.trim(),
        description: description || '',
        price: parseFloat(price),
        stock: parseInt(stock) || 50,
        categoryId: parseInt(categoryId),
        isAvailable: isAvailable !== undefined ? parseBool(isAvailable) : true,
        isBestSeller: isBestSeller !== undefined ? parseBool(isBestSeller) : false,
        image,
      },
      include: { category: true }
    });
    res.status(201).json(menu);
  } catch (err) {
    console.error('[createMenu] Error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, categoryId, isAvailable, isBestSeller } = req.body;
    
    const updateData = {
      name,
      description,
      price: price ? parseFloat(price) : undefined,
      stock: stock ? parseInt(stock) : undefined,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      isAvailable: isAvailable !== undefined ? (isAvailable === 'true' || isAvailable === true) : undefined,
      isBestSeller: isBestSeller !== undefined ? (isBestSeller === 'true' || isBestSeller === true) : undefined,
    };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const menu = await prisma.menu.update({
      where: { id: parseInt(id) },
      data: updateData,
    });
    res.json(menu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if the menu has order references
    const orderedCount = await prisma.orderItem.count({
      where: { menuId: parseInt(id) }
    });

    if (orderedCount > 0) {
      // If ordered previously, soft-delete it by setting isDeleted: true and isAvailable: false
      await prisma.menu.update({
        where: { id: parseInt(id) },
        data: { isDeleted: true, isAvailable: false }
      });
    } else {
      // If not ordered previously, we can safely perform a hard delete
      await prisma.menu.delete({
        where: { id: parseInt(id) },
      });
    }

    res.json({ message: 'Menu item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await prisma.menuCategory.findMany();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await prisma.menuCategory.create({
      data: { name, description }
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const category = await prisma.menuCategory.update({
      where: { id: parseInt(id) },
      data: { name, description }
    });
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.menuCategory.delete({
      where: { id: parseInt(id) },
    });
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
