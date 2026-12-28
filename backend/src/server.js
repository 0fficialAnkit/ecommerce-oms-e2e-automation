const path = require('path');
const express = require('express');                                                                                                                                                                                                       
const cors = require('cors');  
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
require('dotenv').config();                                                                                                                                                                                                                          
const authRoutes = require('./routes/auth');
const checkoutRoutes = require('./routes/checkout');
const orderRoutes = require('./routes/orders');
    const app = express();                                                                                                                                                                                                                    
    app.use(cors());                                                                                                                                                                                                                          
    app.use(express.json());                                                                                                                                                                                                                  
                                                                                                                                                                                                                                              
    // Serve static HTML/CSS/JS frontend                                                                                                                                                                                                      
    app.use(express.static(path.join(__dirname, '../../frontend')));                                                                                                                                                                          
                                                                                                                                                                                                                                              
    // API routes                                                                                                                                                                                                                             
    app.use('/api/auth', authRoutes);   
    app.use('/api/products', productRoutes);
    app.use('/api/cart', cartRoutes);
    app.use('/api/checkout', checkoutRoutes);                                                                                                                                                                                                 
    app.use('/api/orders', orderRoutes);
    app.get('/api/health', (req, res) => {                                                                                                                                                                                                    
      res.json({ status: 'ok' });                                                                                                                                                                                                             
    });                                                                                                                                                                                                                                       
                                                                                                                                                                                                                                              
    const PORT = process.env.PORT || 5001;                                                                                                                                                                                                    
    app.listen(PORT, () => {                                                                                                                                                                                                                  
      console.log(`Server running on http://localhost:${PORT}`);                                                                                                                                                                              
    });