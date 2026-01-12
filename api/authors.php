<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all authors or single author
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM authors WHERE id = $id";
        } else {
            $sql = "SELECT * FROM authors ORDER BY name";
        }
        
        $result = $conn->query($sql);
        $authors = array();
        
        while ($row = $result->fetch_assoc()) {
            $authors[] = $row;
        }
        
        echo json_encode($authors);
        break;
        
    case 'POST':
        // CREATE: Add new author
        $data = json_decode(file_get_contents("php://input"), true);
        
        $name = $conn->real_escape_string($data['name']);
        $biography = isset($data['biography']) ? "'" . $conn->real_escape_string($data['biography']) . "'" : "NULL";
        $nationality = isset($data['nationality']) ? "'" . $conn->real_escape_string($data['nationality']) . "'" : "NULL";
        
        $sql = "INSERT INTO authors (name, biography, nationality) VALUES ('$name', $biography, $nationality)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Author added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update author
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $name = $conn->real_escape_string($data['name']);
            $biography = isset($data['biography']) ? "'" . $conn->real_escape_string($data['biography']) . "'" : "NULL";
            $nationality = isset($data['nationality']) ? "'" . $conn->real_escape_string($data['nationality']) . "'" : "NULL";
            
            $sql = "UPDATE authors SET 
                    name = '$name', 
                    biography = $biography,
                    nationality = $nationality
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Author updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete author
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            // Check if author has books
            $check_sql = "SELECT COUNT(*) as count FROM books WHERE author LIKE '%" . $conn->real_escape_string($data['name']) . "%'";
            $check_result = $conn->query($check_sql);
            $check = $check_result->fetch_assoc();
            
            if ($check['count'] > 0) {
                echo json_encode(["error" => "Cannot delete author. There are books associated with this author."]);
            } else {
                $sql = "DELETE FROM authors WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    echo json_encode(["message" => "Author deleted successfully"]);
                } else {
                    echo json_encode(["error" => $conn->error]);
                }
            }
        }
        break;
}

$conn->close();
?>