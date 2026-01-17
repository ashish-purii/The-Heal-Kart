import { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Card, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/medicines?search=${encodeURIComponent(searchTerm)}`);
        }
    };

    useEffect(() => {
        fetchFeaturedProducts();
    }, []);

    const fetchFeaturedProducts = async () => {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(3);

        if (error) {
            console.error("Error fetching featured products:", error);
        } else {
            setFeaturedProducts(data || []);
        }
        setLoading(false);
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="bg-light py-5 mb-5" style={{
                backgroundImage: 'url("https://images.unsplash.com/photo-1631549916768-4119b2e5f926?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                minHeight: '500px',
                position: 'relative'
            }}>
                <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark opacity-50"></div>
                <Container className="position-relative h-100 d-flex align-items-center justify-content-center">
                    <Row className="w-100 justify-content-center text-center text-white pt-5">
                        <Col md={8} lg={6}>
                            <h1 className="display-4 fw-bold mb-3">Your Health is Our Priority</h1>
                            <p className="lead mb-4">Trusted online pharmacy for medicines, health products, and prescriptions.</p>

                            <Form className="d-flex bg-white p-2 rounded shadow-sm mb-4" onSubmit={handleSearch}>
                                <Form.Control
                                    type="search"
                                    placeholder="Search for medicines, products..."
                                    className="border-0 me-2"
                                    aria-label="Search"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <Button variant="success" type="submit">Search</Button>
                            </Form>

                            <Button as={Link as any} to="/medicines" variant="success" size="lg" className="px-4">
                                Explore Medicines
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Featured Products Section */}
            <Container className="mb-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="mb-0">New Arrivals</h2>
                    <Button as={Link as any} to="/medicines" variant="outline-success">View All</Button>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <Spinner animation="border" variant="success" />
                    </div>
                ) : (
                    <Row>
                        {featuredProducts.map((product) => (
                            <Col key={product.id} md={4} className="mb-4">
                                <Card className="h-100 shadow-sm border-0">
                                    <div style={{ height: '200px', overflow: 'hidden' }}>
                                        <Card.Img
                                            variant="top"
                                            src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}
                                            style={{ objectFit: 'cover', height: '100%', width: '100%' }}
                                        />
                                    </div>
                                    <Card.Body className="d-flex flex-column">
                                        <Card.Title>{product.name}</Card.Title>
                                        <Card.Text className="text-muted text-truncate">
                                            {product.description}
                                        </Card.Text>
                                        <div className="mt-auto d-flex justify-content-between align-items-center">
                                            <h5 className="text-success mb-0">₹{product.price}</h5>
                                            <Button as={Link as any} to="/medicines" variant="primary" size="sm">
                                                View Details
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>

            {/* Why Choose Us Section */}
            <Container className="mb-5">
                <h2 className="text-center mb-4">Why Choose Us?</h2>
                <Row className="text-center">
                    <Col md={4} className="mb-4">
                        <div className="p-4 bg-white shadow-sm rounded h-100">
                            <i className="fas fa-truck-medical fa-3x text-success mb-3"></i>
                            <h4>Fast Delivery</h4>
                            <p>Get your medicines delivered right to your doorstep.</p>
                        </div>
                    </Col>
                    <Col md={4} className="mb-4">
                        <div className="p-4 bg-white shadow-sm rounded h-100">
                            <i className="fas fa-user-md fa-3x text-success mb-3"></i>
                            <h4>Expert Advice</h4>
                            <p>Consult with certified pharmacists for your health queries.</p>
                        </div>
                    </Col>
                    <Col md={4} className="mb-4">
                        <div className="p-4 bg-white shadow-sm rounded h-100">
                            <i className="fas fa-shield-alt fa-3x text-success mb-3"></i>
                            <h4>Genuine Products</h4>
                            <p>100% authentic medicines sourced directly from manufacturers.</p>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Home;
