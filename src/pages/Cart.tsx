import { useEffect, useState } from 'react';
import { Container, Table, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const Cart = () => {
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const navigate = useNavigate();

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        fetchCart(user);
    };

    const fetchCart = async (currentUser: any) => {
        setLoading(true);
        if (currentUser) {
            // Fetch from Supabase
            const { data, error } = await supabase
                .from('cart_items')
                .select(`
                    *,
                    products (
                        name,
                        price,
                        image_url
                    )
                `);

            if (error) {
                console.error("Error fetching cart:", error);
            } else {
                // Transform data to flat structure
                const formattedItems = data?.map(item => ({
                    id: item.id, // Cart Item ID
                    product_id: item.product_id,
                    name: item.products.name,
                    price: item.products.price,
                    quantity: item.quantity,
                    image: item.products.image_url
                })) || [];
                setCartItems(formattedItems);
            }
        } else {
            // Fetch from LocalStorage
            const storedCart = localStorage.getItem('healkartCart');
            if (storedCart) {
                try {
                    setCartItems(JSON.parse(storedCart));
                } catch (e) {
                    setCartItems([]);
                }
            }
        }
        setLoading(false);
    };

    const updateQuantity = async (id: string, newQuantity: number) => {
        if (newQuantity < 1) return;

        if (user) {
            const { error } = await supabase
                .from('cart_items')
                .update({ quantity: newQuantity })
                .eq('id', id);

            if (!error) fetchCart(user);
        } else {
            // LocalStorage Update
            const newCart = cartItems.map(item =>
                item.id === id ? { ...item, quantity: newQuantity } : item
            );
            setCartItems(newCart);
            localStorage.setItem('healkartCart', JSON.stringify(newCart));
        }
    };

    const removeItem = async (id: string) => {
        if (user) {
            const { error } = await supabase
                .from('cart_items')
                .delete()
                .eq('id', id);

            if (!error) fetchCart(user);
        } else {
            // LocalStorage Remove
            const newCart = cartItems.filter(item => item.id !== id);
            setCartItems(newCart);
            localStorage.setItem('healkartCart', JSON.stringify(newCart));
        }
    };

    const total = cartItems.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0);

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="success" />
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <h2 className="mb-4">Shopping Cart</h2>

            {cartItems.length === 0 ? (
                <Alert variant="info">
                    Your cart is empty. <Link to="/medicines">Browse Medicines</Link>
                </Alert>
            ) : (
                <>
                    <Table responsive hover className="mb-4">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Price</th>
                                <th>Quantity</th>
                                <th>Total</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cartItems.map((item: any, index: number) => (
                                <tr key={index}>
                                    <td>{item.name}</td>
                                    <td>₹{item.price}</td>
                                    <td>
                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            className="me-2"
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        >-</Button>
                                        {item.quantity}
                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            className="ms-2"
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        >+</Button>
                                    </td>
                                    <td>₹{item.price * item.quantity}</td>
                                    <td>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => removeItem(item.id)}
                                        >Remove</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>

                    <div className="d-flex justify-content-end align-items-center">
                        <h4 className="me-3">Total: ₹{total}</h4>
                        <Button
                            variant="success"
                            size="lg"
                            onClick={() => navigate('/checkout')}
                        >
                            Proceed to Checkout
                        </Button>
                    </div>
                </>
            )}
        </Container>
    );
};

export default Cart;
