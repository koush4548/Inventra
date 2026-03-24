const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    price: { type: Number, required: true }
});
const Product = mongoose.model('Product', productSchema);

async function seed() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB');
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        console.log('Cleared existing collections');

        // Create Default User
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash('password', 10);
        await User.create({ username: 'admin', password: hashedPassword });
        console.log('Created default user: admin / password');

        // Create Default Products
        await Product.create([
            { name: 'Laptop', qty: 15, price: 999.99 },
            { name: 'Wireless Mouse', qty: 5, price: 25.50 },
            { name: 'Mechanical Keyboard', qty: 12, price: 75.00 },
            { name: 'Monitor 24"', qty: 8, price: 150.00 }
        ]);
        console.log('Seeded initial products');

        console.log('Seeding complete!');
    } catch (err) {
        console.error('Error seeding data:', err);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

seed();
