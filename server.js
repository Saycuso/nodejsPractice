const express = require('express');
const mongoose = require('mongoose');
const app = express();
const PORT = 3000;
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const auth = require('./middleware/auth');

app.use(express.json());
const Product = require('./models/product')

const MONGO_URI = "mongodb+srv://admin:admin123@cluster0.9vi41ps.mongodb.net/?appName=Cluster0";

mongoose.connect(MONGO_URI)
    .then(()=> console.log("✅ Connected to MongoDB successfully!"))
    .catch((err)=> console.error("❌ MongoDB Connection Error:", err));

app.get('/hello' , (req, res) => {
    res.status(200).json({
        message: "Inventory Server is Live!"
    });
});

app.post('/api/register', async(req, res) =>{
    try{
        const {username, password} = req.body;

        // A. Validation
        if(!username || !password){
            return res.status(400).json({ message: "Username and Password required"});
        }

        // B. Check if user already exists (Crucial logic)
        const existingUser = await User.findOne({username});
        if(existingUser){
            return res.status(400).json({message: "User already exists"});
        }
        // C. Hash the Password (The Security Step)
        // 10 is the "salt rounds" (how expensive the calculation is)
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // D. Create the User with the HASHED password
        const newUser = await User.create({
            username,
            password: hashedPassword
        });
        res.status(201).json({message: "User Registered Successfully!"});
    }
    catch (error){
        res.status(500).json({message: "Error registering User", error: error.message})
    }
})

app.post('/api/login', async (req,res)=> {
    try{
        const {username, password} = req.body;

        const user = await User.findOne({username});
        if(!user){
            return res.status(400).json({message: "User not found"});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(400).json({message: "Invalid credentials"});
        }

        const token = jwt.sign(
            {id: user._id},
            "secret123",
            {expiresIn: "1h"}
        );

        res.status(200).json({
            message: "Login Successful!",
            token: token
        })
    }
        catch(error){
            res.status(500).json({message: "Error logging in ", error: error.message});
        }
})

app.get('/api/products', async(req, res) => {
    try{
        const allProducts = await Product.find();
        res.status(200).json({allProducts})
    } catch(error){
        res.status(500).json({message: error.message})
    }
})

// 2. CREATE (POST) - Add a new product
app.post('/api/products', auth, async (req, res) => {

    try{
    const newProductData = req.body;  // 1. Get the data the user sent

    const product = await Product.create(newProductData);

    res.status(201).json(product)
    }
    catch (error) {
        console.log(error);
        res.status(500).json({message: "Something went wrong"})
    }
});

// 3. DELETE ROUTE - Remove a product by ID
// Notice the ":id" -> this is a URL Parameter (Variable)
app.delete('/api/products/:id', async (req, res) => {

    try{
        const { id } = req.params;

        const deletedProduct = await Product.findByIdAndDelete(id);

        if(!deletedProduct){
            return res.status(404).json({message: "Product not found"});
        }
        res.status(200).json({message: "Product deleted successfully"});
    } catch (error) {
        res.status(500).json({message: error.message });
    }
    // const idToDelete = parseInt(req.params.id);

    // const productExists = products.find(p=> p.id === idToDelete);
    // if(!productExists){
    //     return res.status(404).json({message: "Product not found!"})
    // }
    // products = products.filter(p => p.id !== idToDelete);

    // res.status(200).json({
    //     message:`Product with ID ${idToDelete} deleted successfully.`,
    //     remainingStock: products.length})
})

// 4. UPDATE ROUTE (PUT) - Edit an existing product
app.put('/api/products/:id', async (req, res)=> {
    try{
        const {id} = req.params;
        const updatedProduct = await Product.findByIdAndUpdate(id, req.body, {new: true});

        if(!updatedProduct){
            return res.status(404).json({message: "Product not found"});
        }
        res.status(200).json(updatedProduct);
    } catch (error){
        res.status(500).json({message: error.message});
    }
    // const idToUpdate = parseInt(req.params.id);
    // const updates = req.body;

    // const index = products.findIndex(p=> p.id === idToUpdate);

    // if(index === -1){
    //     return res.status(404).json({message: "Product not found"});
    // }

    // products[index] = {
    //     ...products[index],
    //     ...updates
    // }

    // res.status(200).json({
    //     message: "Product updates successfully!",
    //     updatedProduct: products[index]
    // });
});

app.listen(PORT, ()=> {
    console.log(`Server is running on http://localhost:${PORT}`)
})