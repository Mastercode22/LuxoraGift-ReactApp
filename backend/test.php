<?php 
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer dummy'; 
$_GET['route'] = 'admin/analytics'; 
require 'index.php';
