<?php
require 'backend/config/Database.php';
$db = Database::getInstance();
$s = $db->query('DESCRIBE products');
foreach($s->fetchAll(PDO::FETCH_ASSOC) as $r) {
    echo $r['Field'] . ' | ' . $r['Type'] . PHP_EOL;
}
