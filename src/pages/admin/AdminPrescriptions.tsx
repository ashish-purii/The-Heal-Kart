import { useState, useEffect } from 'react';
import { Container, Table, Button, Badge, Spinner, Alert, Modal } from 'react-bootstrap';
import { supabase } from '../../lib/supabaseClient';

const AdminPrescriptions = () => {
    const [prescriptions, setPrescriptions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageLoading, setImageLoading] = useState(false);

    useEffect(() => {
        fetchPrescriptions();
    }, []);

    const fetchPrescriptions = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('prescriptions')
            .select(`
                *,
                profiles:user_id (full_name) 
            `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching prescriptions:", error);
            alert("Failed to fetch prescriptions.");
        } else {
            setPrescriptions(data || []);
        }
        setLoading(false);
    };

    const handleViewImage = async (prescription: any) => {
        setSelectedPrescription(prescription);
        setShowModal(true);
        setImageLoading(true);
        setImageUrl(null);

        // Generate Signed URL for private bucket
        // path was stored as "user_id/filename"
        // remove "prescriptions/" if strictly stored as path, but my insert logic stored the full path relative to bucket root?
        // Let's check insert logic: `${user.id}/${fileName}` -> this is path relative to bucket.
        try {
            const { data, error } = await supabase.storage
                .from('prescriptions')
                .createSignedUrl(prescription.image_url, 60 * 60); // 1 hour validity

            if (error) throw error;
            if (data) setImageUrl(data.signedUrl);
        } catch (error) {
            console.error("Error generating signed URL:", error);
            alert("Could not load image.");
        } finally {
            setImageLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        const { error } = await supabase
            .from('prescriptions')
            .update({ status: newStatus })
            .eq('id', id);

        if (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status.");
        } else {
            setPrescriptions(prescriptions.map(p => p.id === id ? { ...p, status: newStatus } : p));
            if (selectedPrescription?.id === id) {
                setSelectedPrescription({ ...selectedPrescription, status: newStatus });
            }
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Pending': return 'warning';
            case 'Approved': return 'success';
            case 'Rejected': return 'danger';
            default: return 'secondary';
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="success" />
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <h2 className="mb-4">Manage Prescriptions</h2>

            {prescriptions.length === 0 ? (
                <Alert variant="info">No uploaded prescriptions found.</Alert>
            ) : (
                <Table responsive hover>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>User</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {prescriptions.map((p) => (
                            <tr key={p.id}>
                                <td>{new Date(p.created_at).toLocaleDateString()}</td>
                                <td>{p.profiles?.full_name || 'Anonymous'} <br /><small className="text-muted">{p.user_id.slice(0, 8)}...</small></td>
                                <td><Badge bg={getStatusBadge(p.status)}>{p.status}</Badge></td>
                                <td>
                                    <Button variant="outline-primary" size="sm" onClick={() => handleViewImage(p)}>
                                        View Image
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}

            {/* View Image Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Prescription Details</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">
                    {imageLoading ? (
                        <Spinner animation="border" />
                    ) : imageUrl ? (
                        <img src={imageUrl} alt="Prescription" className="img-fluid rounded border" style={{ maxHeight: '500px' }} />
                    ) : (
                        <p className="text-danger">Image not available.</p>
                    )}

                    {selectedPrescription && (
                        <div className="mt-3">
                            <p><strong>Current Status:</strong> <Badge bg={getStatusBadge(selectedPrescription.status)}>{selectedPrescription.status}</Badge></p>
                            <div className="d-flex justify-content-center gap-2">
                                <Button
                                    variant="success"
                                    onClick={() => handleStatusUpdate(selectedPrescription.id, 'Approved')}
                                    disabled={selectedPrescription.status === 'Approved'}
                                >
                                    Approve
                                </Button>
                                <Button
                                    variant="danger"
                                    onClick={() => handleStatusUpdate(selectedPrescription.id, 'Rejected')}
                                    disabled={selectedPrescription.status === 'Rejected'}
                                >
                                    Reject
                                </Button>
                            </div>
                        </div>
                    )}
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default AdminPrescriptions;
