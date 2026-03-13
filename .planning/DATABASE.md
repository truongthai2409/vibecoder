# Database Schema

## users

id
email
created_at

## notes

id
user_id
title
content
created_at
updated_at

## documents

id
user_id
file_name
file_path
file_type
uploaded_at

## document_chunks

id
document_id
content
embedding

## chat_messages

id
user_id
message
role
created_at