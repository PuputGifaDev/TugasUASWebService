<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all categories or single category
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM categories WHERE id = $id";
        } else {
            $sql = "SELECT * FROM categories ORDER BY name";
        }
        
        $result = $conn->query($sql);
        $categories = array();
        
        while ($row = $result->fetch_assoc()) {
            $categories[] = $row;
        }
        
        echo json_encode($categories);
        break;
        
    case 'POST':
        // CREATE: Add new category
        $data = json_decode(file_get_contents("php://input"), true);
        
        $name = $conn->real_escape_string($data['name']);
        $description = isset($data['description']) ? "'" . $conn->real_escape_string($data['description']) . "'" : "NULL";
        
        $sql = "INSERT INTO categories (name, description) VALUES ('$name', $description)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Category added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update category
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $name = $conn->real_escape_string($data['name']);
            $description = isset($data['description']) ? "'" . $conn->real_escape_string($data['description']) . "'" : "NULL";
            
            $sql = "UPDATE categories SET 
                    name = '$name', 
                    description = $description
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Category updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete category
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            // Check if category has books
            $check_sql = "SELECT COUNT(*) as count FROM books WHERE category_id = $id";
            $check_result = $conn->query($check_sql);
            $check = $check_result->fetch_assoc();
            
            if ($check['count'] > 0) {
                echo json_encode(["error" => "Cannot delete category. There are books associated with this category."]);
            } else {
                $sql = "DELETE FROM categories WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    echo json_encode(["message" => "Category deleted successfully"]);
                } else {
                    echo json_encode(["error" => $conn->error]);
                }
            }
        }
        break;
}

$conn->close();
?>