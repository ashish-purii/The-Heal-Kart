import { Container, Row, Col, Card, Button, Spinner, Form, InputGroup } from 'react-bootstrap';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

import { useSearchParams } from 'react-router-dom';

const Medicines = () => {
    const [searchParams] = useSearchParams();
    const [products, setProducts] = useState<any[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        const query = searchParams.get('search') || '';
        setSearchTerm(query);
        filterProducts(query, products);
    }, [searchParams, products]);

    const filterProducts = (query: string, allProducts: any[]) => {
        if (!query) {
            setFilteredProducts(allProducts);
        } else {
            const lowerQuery = query.toLowerCase();
            const filtered = allProducts.filter(p =>
                p.name.toLowerCase().includes(lowerQuery) ||
                (p.description && p.description.toLowerCase().includes(lowerQuery))
            );
            setFilteredProducts(filtered);
        }
    };

    const fetchProducts = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching products:', error);
        } else {
            setProducts(data || []);
        }
        setLoading(false);
    };

    const addToCart = async (product: any) => {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
            // Supabase Logic
            try {
                const { data: existingItem, error: fetchError } = await supabase
                    .from('cart_items')
                    .select('*')
                    .eq('user_id', user.id)
                    .eq('product_id', product.id)
                    .single(); // Returns row or null (error if multiple or none found in some configs, strictly single() errors if 0)

                if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "Row not found"
                    console.error('Error fetching cart item:', fetchError);
                    return;
                }

                if (existingItem) {
                    const { error } = await supabase
                        .from('cart_items')
                        .update({ quantity: existingItem.quantity + 1 })
                        .eq('id', existingItem.id);
                    if (error) throw error;
                } else {
                    const { error } = await supabase
                        .from('cart_items')
                        .insert({
                            user_id: user.id,
                            product_id: product.id,
                            quantity: 1
                        });
                    if (error) throw error;
                }
                alert(`${product.name} added to cart!`);
            } catch (error) {
                console.error('Error adding to Supabase cart:', error);
                alert('Failed to add to cart.');
            }
        } else {
            // LocalStorage Logic (Fallback)
            const storedCart = JSON.parse(localStorage.getItem('healkartCart') || '[]');
            const existingItem = storedCart.find((item: any) => item.id === product.id);

            let newCart;
            if (existingItem) {
                newCart = storedCart.map((item: any) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                newCart = [...storedCart, { ...product, quantity: 1 }];
            }

            localStorage.setItem('healkartCart', JSON.stringify(newCart));
            alert(`${product.name} added to cart! (Guest)`);
            window.location.reload();
        }
    };

    return (
        <Container className="py-5">
            <h2 className="mb-4">Medicines & Health Products</h2>

            {searchTerm && <p className="text-muted">Showing results for: <strong>"{searchTerm}"</strong></p>}

            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="success" />
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="text-center py-5">
                    <h4>No products found.</h4>
                    <p>Try searching for something else or browse all medicines.</p>
                </div>
            ) : (
                <Row>
                    {filteredProducts.map((item) => (
                        <Col key={item.id} md={4} lg={3} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                <Card.Img
                                    variant="top"
                                    src={item.image_url || item.image || "https://placehold.co/300x200?text=Medicine"}
                                    alt={item.name}
                                    style={{ height: '200px', objectFit: 'cover' }}
                                />
                                <Card.Body className="d-flex flex-column">
                                    <Card.Title>{item.name}</Card.Title>
                                    <Card.Text className="text-muted small flex-grow-1">
                                        {item.description}
                                    </Card.Text>
                                    <div className="d-flex justify-content-between align-items-center mt-3">
                                        <h5 className="mb-0 text-success">₹{item.price}</h5>
                                        <Button
                                            variant="outline-success"
                                            size="sm"
                                            onClick={() => addToCart(item)}
                                        >
                                            Add to Cart
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
        </Container>
    );
};

export default Medicines;
