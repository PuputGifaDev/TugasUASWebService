<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all publishers or single publisher
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM publishers WHERE id = $id";
        } else {
            $sql = "SELECT * FROM publishers ORDER BY name";
        }
        
        $result = $conn->query($sql);
        $publishers = array();
        
        while ($row = $result->fetch_assoc()) {
            $publishers[] = $row;
        }
        
        echo json_encode($publishers);
        break;
        
    case 'POST':
        // CREATE: Add new publisher
        $data = json_decode(file_get_contents("php://input"), true);
        
        $name = $conn->real_escape_string($data['name']);
        $address = isset($data['address']) ? "'" . $conn->real_escape_string($data['address']) . "'" : "NULL";
        $phone = isset($data['phone']) ? "'" . $conn->real_escape_string($data['phone']) . "'" : "NULL";
        $email = isset($data['email']) ? "'" . $conn->real_escape_string($data['email']) . "'" : "NULL";
        
        $sql = "INSERT INTO publishers (name, address, phone, email) VALUES ('$name', $address, $phone, $email)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Publisher added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update publisher
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $name = $conn->real_escape_string($data['name']);
            $address = isset($data['address']) ? "'" . $conn->real_escape_string($data['address']) . "'" : "NULL";
            $phone = isset($data['phone']) ? "'" . $conn->real_escape_string($data['phone']) . "'" : "NULL";
            $email = isset($data['email']) ? "'" . $conn->real_escape_string($data['email']) . "'" : "NULL";
            
            $sql = "UPDATE publishers SET 
                    name = '$name', 
                    address = $address,
                    phone = $phone,
                    email = $email
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Publisher updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete publisher
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            $sql = "DELETE FROM publishers WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Publisher deleted successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
}

$conn->close();
?>