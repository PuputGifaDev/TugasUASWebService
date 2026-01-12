<?php
include 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // READ: Get all members or single member
        if (isset($_GET['id'])) {
            $id = intval($_GET['id']);
            $sql = "SELECT * FROM members WHERE id = $id";
        } else {
            $sql = "SELECT * FROM members ORDER BY full_name";
        }
        
        $result = $conn->query($sql);
        $members = array();
        
        while ($row = $result->fetch_assoc()) {
            $members[] = $row;
        }
        
        echo json_encode($members);
        break;
        
    case 'POST':
        // CREATE: Add new member
        $data = json_decode(file_get_contents("php://input"), true);
        
        $member_code = $conn->real_escape_string($data['member_code']);
        $full_name = $conn->real_escape_string($data['full_name']);
        $email = isset($data['email']) ? "'" . $conn->real_escape_string($data['email']) . "'" : "NULL";
        $phone = isset($data['phone']) ? "'" . $conn->real_escape_string($data['phone']) . "'" : "NULL";
        $address = isset($data['address']) ? "'" . $conn->real_escape_string($data['address']) . "'" : "NULL";
        $status = isset($data['status']) ? "'" . $conn->real_escape_string($data['status']) . "'" : "'active'";
        
        $sql = "INSERT INTO members (member_code, full_name, email, phone, address, status) 
                VALUES ('$member_code', '$full_name', $email, $phone, $address, $status)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["id" => $conn->insert_id, "message" => "Member added successfully"]);
        } else {
            echo json_encode(["error" => $conn->error]);
        }
        break;
        
    case 'PUT':
        // UPDATE: Update member
        parse_str(file_get_contents("php://input"), $put_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            $member_code = $conn->real_escape_string($data['member_code']);
            $full_name = $conn->real_escape_string($data['full_name']);
            $email = isset($data['email']) ? "'" . $conn->real_escape_string($data['email']) . "'" : "NULL";
            $phone = isset($data['phone']) ? "'" . $conn->real_escape_string($data['phone']) . "'" : "NULL";
            $address = isset($data['address']) ? "'" . $conn->real_escape_string($data['address']) . "'" : "NULL";
            $status = isset($data['status']) ? "'" . $conn->real_escape_string($data['status']) . "'" : "'active'";
            
            $sql = "UPDATE members SET 
                    member_code = '$member_code', 
                    full_name = '$full_name', 
                    email = $email, 
                    phone = $phone, 
                    address = $address,
                    status = $status
                    WHERE id = $id";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode(["message" => "Member updated successfully"]);
            } else {
                echo json_encode(["error" => $conn->error]);
            }
        }
        break;
        
    case 'DELETE':
        // DELETE: Delete member
        parse_str(file_get_contents("php://input"), $delete_vars);
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (isset($data['id'])) {
            $id = intval($data['id']);
            
            // Check if member has active loans
            $check_sql = "SELECT COUNT(*) as count FROM loans WHERE member_id = $id AND status IN ('borrowed', 'overdue')";
            $check_result = $conn->query($check_sql);
            $check = $check_result->fetch_assoc();
            
            if ($check['count'] > 0) {
                echo json_encode(["error" => "Cannot delete member. There are active loans for this member."]);
            } else {
                $sql = "DELETE FROM members WHERE id = $id";
                
                if ($conn->query($sql) === TRUE) {
                    echo json_encode(["message" => "Member deleted successfully"]);
                } else {
                    echo json_encode(["error" => $conn->error]);
                }
            }
        }
        break;
}

$conn->close();
?>