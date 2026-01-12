<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all loans
        $sql = "SELECT l.*, b.title as book_title, m.full_name as member_name 
                FROM loans l
                JOIN books b ON l.book_id = b.id
                JOIN members m ON l.member_id = m.id
                ORDER BY l.loan_date DESC";
        
        $result = $conn->query($sql);
        $loans = array();
        
        while ($row = $result->fetch_assoc()) {
            $loans[] = $row;
        }
        
        echo json_encode($loans);
        break;
        
    case 'POST':
        // CREATE: Add new loan
        $input = file_get_contents("php://input");
        $data = json_decode($input, true);
        
        if (!$data) {
            echo json_encode(["error" => "Invalid JSON data"]);
            break;
        }
        
        $book_id = intval($data['book_id']);
        $member_id = intval($data['member_id']);
        $loan_date = $conn->real_escape_string($data['loan_date']);
        $due_date = $conn->real_escape_string($data['due_date']);
        
        // Start transaction
        $conn->begin_transaction();
        
        try {
            // 1. Check if book is available
            $check_sql = "SELECT available_copies FROM books WHERE id = $book_id";
            $check_result = $conn->query($check_sql);
            $book = $check_result->fetch_assoc();
            
            if (!$book || $book['available_copies'] <= 0) {
                throw new Exception("Buku tidak tersedia untuk dipinjam");
            }
            
            // 2. Insert loan
            $sql = "INSERT INTO loans (book_id, member_id, loan_date, due_date, status) 
                    VALUES ($book_id, $member_id, '$loan_date', '$due_date', 'borrowed')";
            
            if (!$conn->query($sql)) {
                throw new Exception("Gagal mencatat peminjaman: " . $conn->error);
            }
            
            $loan_id = $conn->insert_id;
            
            // 3. Update book copies
            $update_sql = "UPDATE books SET available_copies = available_copies - 1 WHERE id = $book_id";
            if (!$conn->query($update_sql)) {
                throw new Exception("Gagal update stok buku: " . $conn->error);
            }
            
            $conn->commit();
            echo json_encode([
                "id" => $loan_id, 
                "message" => "Peminjaman berhasil dicatat",
                "success" => true
            ]);
            
        } catch (Exception $e) {
            $conn->rollback();
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;
        
    default:
        echo json_encode(["error" => "Method not allowed"]);
        break;
}

$conn->close();
?>