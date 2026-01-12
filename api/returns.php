<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    $loan_id = $data['loan_id'];
    $return_date = $data['return_date'];
    $fine_paid = $data['fine_paid'] ?? 0;
    $notes = $data['notes'] ?? '';
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Get book_id from loan
        $sql = "SELECT book_id FROM loans WHERE id = $loan_id";
        $result = $conn->query($sql);
        $loan = $result->fetch_assoc();
        $book_id = $loan['book_id'];
        
        // Update loan
        $sql = "UPDATE loans SET return_date = '$return_date', status = 'returned', fine = $fine_paid WHERE id = $loan_id";
        $conn->query($sql);
        
        // Update book copies
        $sql = "UPDATE books SET available_copies = available_copies + 1 WHERE id = $book_id";
        $conn->query($sql);
        
        // Insert return record
        $sql = "INSERT INTO returns (loan_id, return_date, fine_paid, notes) 
                VALUES ($loan_id, '$return_date', $fine_paid, '$notes')";
        $conn->query($sql);
        $return_id = $conn->insert_id;
        
        $conn->commit();
        echo json_encode(["id" => $return_id, "message" => "Book returned successfully"]);
    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(["error" => $e->getMessage()]);
    }
}

$conn->close();
?>