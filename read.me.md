# 🍃 MongoDB Document Architecture: Relationship Mapping Patterns

A clean, production-ready implementation showcasing fundamental data modeling and relationship mapping strategies in MongoDB using Node.js and Mongoose. This project deliberately avoids complex aggregation pipelines or heavy join lookups to clearly demonstrate MongoDB's core architectural advantages: **Data Embedding (One-to-Few)** and **Data Referencing (One-to-Many)**.

---

## 🏗️ Architectural Overview & Design Patterns

Unlike relational databases that rely heavily on joining tables via primary and foreign keys, MongoDB approaches relationships based on application access patterns.

### 1. Embedded Data Pattern (One-to-Few)
* **Implementation:** The `comments` array is nested directly within individual `Post` documents.
* **Why it's used:** Comments natively belong to a single, localized parent post. When fetching a blog post, users almost always expect to load its comments concurrently. Embedding eliminates costly multi-collection reads and returns everything in a single, atomic network query.

### 2. Referenced Data Pattern (One-to-Many)
* **Implementation:** The `posts` collection maps back to the `users` collection by storing a unique `authorId` (`mongoose.Schema.Types.ObjectId`).
* **Why it's used:** An author can write an infinite number of posts. If we embedded all posts inside a user document, the system would risk hitting MongoDB's strict **16MB document size limit**. Furthermore, user profiles change over time (e.g., updating an email address); keeping users independent ensures data modification happens exactly in one centralized document without expensive scatter-gather writes across thousands of historical posts.

---

## 🛠️ Prerequisites & Local Environment

Before executing the application, ensure your local or cloud environment meets the following specifications:
* **Node.js:** v18.x or higher
* **MongoDB:** v6.0 or higher running locally (or an active MongoDB Atlas cluster URI string)
* **Package Manager:** npm (bundled with Node.js)

---

## 📁 Installation & Initialization

Follow these commands to configure, populate, and execute the repository inside your localized workspace.

### 1. Initialize Project Directory
```bash
mkdir mongodb-relationship-mapping
cd mongodb-relationship-mapping
npm init -y