<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all reviews or single review
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT r.*, b.title as book_title 
                    FROM reviews r
                    JOIN books b ON r.book_id = b.id
                    WHERE r.id = $id";
        } else {
            $sql = "SELECT r.*, b.title as book_title 
                    FROM reviews r
                    JOIN books b ON r.book_id = b.id
                    ORDER BY r.review_date DESC";
        }
        
        $result = $conn->query($sql);
        $reviews = array();
        
        while ($row = $result->fetch_assoc()) {
            $reviews[] = $row;
        }
        
        echo json_encode($reviews);
        break;
        
    case 'POST':
        // CREATE: Add new review
        $data = json_decode(file_get_contents("php://input"), true);
        
        $book_id = intval($data['book_id']);
        $reviewer_name = $conn->real_escape_string($data['reviewer_name']);
        $rating = intval($data['rating']);
        $comment = isset($data['comment']) ? "'" . $conn->real_escape_string($data['comment']) . "'" : "NULL";
        
        $sql = "INSERT INTO reviews (book_id, reviewer_name, rating, comment) 
                VALUES ($book_id, '$reviewer_name', $rating, $comment)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Review added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update review
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $reviewer_name = $conn->real_escape_string($data['reviewer_name']);
            $rating = intval($data['rating']);
            $comment = isset($data['comment']) ? "'" . $conn->real_escape_string($data['comment']) . "'" : "NULL";
            
            $sql = "UPDATE reviews SET 
                    reviewer_name = '$reviewer_name', 
                    rating = $rating,
                    comment = $comment
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Review updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete review
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            $sql = "DELETE FROM reviews WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Review deleted successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
}

$conn->close();
?>