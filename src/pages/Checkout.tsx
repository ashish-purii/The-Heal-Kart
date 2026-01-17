import { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, ListGroup, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const Checkout = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [cartItems, setCartItems] = useState<any[]>([]);
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        fullName: '',
        address: '',
        city: '',
        zip: '',
        details: ''
    });


    const fetchCart = async () => {
        // Fetch Cart
        const { data, error } = await supabase
            .from('cart_items')
            .select(`
                *,
                products (
                    name,
                    price
                )
            `);

        if (error || !data || data.length === 0) {
            alert("Your cart is empty.");
            navigate('/cart');
            return;
        }

        const formattedItems = data.map(item => ({
            id: item.id, // Cart Item ID
            product_id: item.product_id,
            name: item.products.name,
            price: item.products.price,
            quantity: item.quantity
        }));

        setCartItems(formattedItems);
        setLoading(false);
    };

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            setUser(user);
            fetchCart();

            // Fetch profile for pre-fill
            const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (profile) {
                setFormData(prev => ({
                    ...prev,
                    fullName: profile.full_name || '',
                    address: profile.address || '',
                }));
            }
        } else {
            alert("Please login to proceed to checkout.");
            navigate('/login');
        }
    };

    useEffect(() => {
        checkUser();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const placeOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const totalAmount = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const fullAddress = `${formData.address}, ${formData.city} - ${formData.zip}`;

        try {
            // 1. Create Order
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    full_name: formData.fullName,
                    address: fullAddress,
                    details: formData.details,
                    total_amount: totalAmount,
                    status: 'Pending'
                })
                .select()
                .single();

            if (orderError) throw orderError;

            // 2. Create Order Items
            const orderItemsData = cartItems.map(item => ({
                order_id: orderData.id,
                product_id: item.product_id,
                product_name: item.name,
                price: item.price,
                quantity: item.quantity
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItemsData);

            if (itemsError) throw itemsError;

            // 3. Clear Cart
            const { error: clearError } = await supabase
                .from('cart_items')
                .delete()
                .eq('user_id', user.id);

            if (clearError) throw clearError;

            alert("Order placed successfully!");
            navigate('/'); // Redirect to Home or Orders page

        } catch (error: any) {
            console.error("Order placement failed:", error);
            alert("Failed to place order: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="success" />
            </Container>
        );
    }

    const total = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    return (
        <Container className="py-5">
            <h2 className="mb-4">Checkout</h2>
            <Row>
                <Col md={8}>
                    <Card className="shadow-sm mb-4">
                        <Card.Header className="bg-white">
                            <h5 className="mb-0">Shipping Details</h5>
                        </Card.Header>
                        <Card.Body>
                            <Form onSubmit={placeOrder}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="fullName"
                                        required
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        name="address"
                                        required
                                        value={formData.address}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>City</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="city"
                                                required
                                                value={formData.city}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Zip Code</Form.Label>
                                            <Form.Control
                                                type="text"
                                                name="zip"
                                                required
                                                value={formData.zip}
                                                onChange={handleChange}
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-3">
                                    <Form.Label>Additional Notes</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        name="details"
                                        value={formData.details}
                                        onChange={handleChange}
                                    />
                                </Form.Group>

                                <div className="d-grid">
                                    <Button variant="success" type="submit" size="lg">
                                        Place Order (Pay on Delivery)
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={4}>
                    <Card className="shadow-sm">
                        <Card.Header className="bg-light">
                            <h5 className="mb-0">Order Summary</h5>
                        </Card.Header>
                        <ListGroup variant="flush">
                            {cartItems.map((item, idx) => (
                                <ListGroup.Item key={idx} className="d-flex justify-content-between lh-sm">
                                    <div>
                                        <h6 className="my-0">{item.name}</h6>
                                        <small className="text-muted">Qty: {item.quantity}</small>
                                    </div>
                                    <span className="text-muted">₹{item.price * item.quantity}</span>
                                </ListGroup.Item>
                            ))}
                            <ListGroup.Item className="d-flex justify-content-between bg-light fw-bold">
                                <span>Total (INR)</span>
                                <strong>₹{total}</strong>
                            </ListGroup.Item>
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Checkout;
