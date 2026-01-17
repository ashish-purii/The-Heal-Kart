import { useState } from 'react';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabaseClient';

const AddProduct = () => {
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        description: '',
        image: ''
    });
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const { error } = await supabase
                .from('products')
                .insert([
                    {
                        name: formData.name,
                        price: parseFloat(formData.price),
                        description: formData.description,
                        image_url: formData.image,
                        category: 'General'
                    }
                ]);

            if (error) throw error;

            setSuccess('Product added successfully!');

            // Clear form
            setFormData({
                name: '',
                price: '',
                description: '',
                image: ''
            });

            // Redirect after short delay
            setTimeout(() => {
                navigate('/admin/dashboard');
            }, 1500);

        } catch (error: any) {
            console.error('Error adding product:', error);
            alert('Error adding product: ' + error.message);
        }
    };

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow">
                        <Card.Header className="bg-success text-white">
                            <h4 className="mb-0">Add New Medicine</h4>
                        </Card.Header>
                        <Card.Body className="p-4">
                            {success && <Alert variant="success">{success}</Alert>}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Medicine Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        placeholder="e.g. Paracetamol"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Price (₹)</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="price"
                                        placeholder="e.g. 50"
                                        value={formData.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="description"
                                        placeholder="Product details..."
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label>Image URL (Cloudinary Link)</Form.Label>
                                    <Form.Control
                                        type="url"
                                        name="image"
                                        placeholder="https://res.cloudinary.com/..."
                                        value={formData.image}
                                        onChange={handleChange}
                                        required
                                    />
                                    <Form.Text className="text-muted">
                                        Please provide a valid direct image link.
                                    </Form.Text>
                                </Form.Group>

                                <div className="d-grid gap-2">
                                    <Button variant="success" type="submit" size="lg">
                                        Add Product
                                    </Button>
                                    <Button variant="outline-secondary" onClick={() => navigate('/admin/dashboard')}>
                                        Cancel
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AddProduct;
