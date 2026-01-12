<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all books or single book
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT b.*, c.name as category_name 
                    FROM books b 
                    LEFT JOIN categories c ON b.category_id = c.id
                    WHERE b.id = $id";
        } else {
            $sql = "SELECT b.*, c.name as category_name 
                    FROM books b 
                    LEFT JOIN categories c ON b.category_id = c.id
                    ORDER BY b.title";
        }
        
        $result = $conn->query($sql);
        $books = array();
        
        while ($row = $result->fetch_assoc()) {
            $books[] = $row;
        }
        
        echo json_encode($books);
        break;
        
    case 'POST':
        // CREATE: Add new book
        $data = json_decode(file_get_contents("php://input"), true);
        
        $title = $conn->real_escape_string($data['title']);
        $author = $conn->real_escape_string($data['author']);
        $isbn = isset($data['isbn']) ? "'" . $conn->real_escape_string($data['isbn']) . "'" : "NULL";
        $year_published = isset($data['year_published']) ? intval($data['year_published']) : "NULL";
        $category_id = isset($data['category_id']) ? intval($data['category_id']) : "NULL";
        $total_copies = isset($data['total_copies']) ? intval($data['total_copies']) : 1;
        
        $sql = "INSERT INTO books (title, author, isbn, year_published, category_id, total_copies, available_copies) 
                VALUES ('$title', '$author', $isbn, $year_published, $category_id, $total_copies, $total_copies)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Book added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update book
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $title = $conn->real_escape_string($data['title']);
            $author = $conn->real_escape_string($data['author']);
            $isbn = isset($data['isbn']) ? "'" . $conn->real_escape_string($data['isbn']) . "'" : "NULL";
            $year_published = isset($data['year_published']) ? intval($data['year_published']) : "NULL";
            $category_id = isset($data['category_id']) ? intval($data['category_id']) : "NULL";
            $total_copies = isset($data['total_copies']) ? intval($data['total_copies']) : 1;
            
            // Get current available copies
            $current_sql = "SELECT available_copies, total_copies FROM books WHERE id = $id";
            $current_result = $conn->query($current_sql);
            $current = $current_result->fetch_assoc();
            
            $available_copies = $current['available_copies'];
            $old_total_copies = $current['total_copies'];
            
            // Calculate new available copies
            $difference = $total_copies - $old_total_copies;
            $new_available_copies = $available_copies + $difference;
            
            $sql = "UPDATE books SET 
                    title = '$title', 
                    author = '$author', 
                    isbn = $isbn, 
                    year_published = $year_published, 
                    category_id = $category_id, 
                    total_copies = $total_copies,
                    available_copies = $new_available_copies
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Book updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete book
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            // Check if book has loans
            $check_sql = "SELECT COUNT(*) as count FROM loans WHERE book_id = $id AND status IN ('borrowed', 'overdue')";
            $check_result = $conn->query($check_sql);
            $check = $check_result->fetch_assoc();
            
            if ($check['count'] > 0) {
                echo json_encode(["error" => "Cannot delete book. There are active loans for this book."]);
            } else {
                $sql = "DELETE FROM books WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    echo json_encode(["message" => "Book deleted successfully"]);
                } else {
                    echo json_encode(["error" => $conn->error]);
                }
            }
        }
        break;
}

$conn->close();
?>