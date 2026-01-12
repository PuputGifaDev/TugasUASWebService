<?php
include 'config.php';

$stats = array();

// Total Books
$result = $conn->query("SELECT COUNT(*) as count FROM books");
$stats['totalBooks'] = $result->fetch_assoc()['count'];

// Available Books
$result = $conn->query("SELECT SUM(available_copies) as count FROM books");
$stats['availableBooks'] = $result->fetch_assoc()['count'] ?? 0;

// Total Members
$result = $conn->query("SELECT COUNT(*) as count FROM members");
$stats['totalMembers'] = $result->fetch_assoc()['count'];

// Active Loans
$result = $conn->query("SELECT COUNT(*) as count FROM loans WHERE status IN ('borrowed', 'overdue')");
$stats['activeLoans'] = $result->fetch_assoc()['count'];

// Total Categories
$result = $conn->query("SELECT COUNT(*) as count FROM categories");
$stats['totalCategories'] = $result->fetch_assoc()['count'];

// Popular Books
$result = $conn->query("SELECT b.title, COUNT(l.id) as loan_count 
                        FROM books b 
                        LEFT JOIN loans l ON b.id = l.book_id 
                        GROUP BY b.id 
                        ORDER BY loan_count DESC 
                        LIMIT 5");
$popularBooks = array();
while ($row = $result->fetch_assoc()) {
    $popularBooks[] = $row;
}
$stats['popularBooks'] = $popularBooks;

echo json_encode($stats);
$conn->close();
?>