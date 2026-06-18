const mongoose = require('mongoose');

// ==========================================
// 1. DATABASE CONNECTION
// ==========================================
const MONGO_URI = 'mongodb://localhost:2027/simple_relationship_demo'; // Adjust URI/port as needed

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Successfully connected to MongoDB.');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
}

// ==========================================
// 2. SCHEMAS & MODELS (Relationship Mapping)
// ==========================================

// User Schema (Standalone Parent Entity)
const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: [true, 'Username is required'], 
    unique: true,
    trim: true 
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    unique: true,
    lowercase: true 
  },
  joinedAt: { 
    type: Date, 
    default: Date.now 
  }
});
const User = mongoose.model('User', userSchema);

// Post Schema 
// - Demonstrates Reference (authorId mapped to User model)
// - Demonstrates Embedding (comments array nested directly inside)
const postSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Post title is required'],
    trim: true 
  },
  content: { 
    type: String, 
    required: [true, 'Post content cannot be empty'] 
  },
  
  // 1-to-Many Reference: Stores only the ObjectId of a User document
  authorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'An author ID must be linked to this post'] 
  },
  
  tags: [{ 
    type: String, 
    lowercase: true 
  }],
  
  // 1-to-Few Embedding: Comments belong strictly to this post document
  comments: [{
    username: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true // Automatically handles createdAt and updatedAt for the post
});
const Post = mongoose.model('Post', postSchema);

// ==========================================
// 3. MAIN EXECUTION FLOW
// ==========================================
async function main() {
  // Ensure we are connected to the database
  await connectDB();

  try {
    // Clear existing data to ensure a clean slate every time you run this script
    await User.deleteMany({});
    await Post.deleteMany({});
    console.log('\n--- Database Cleared ---');

    // ------------------------------------------
    // STEP A: Insert Parent Data (User)
    // ------------------------------------------
    console.log('\nCreating a new user...');
    const sampleUser = await User.create({
      username: 'coder_jay',
      email: 'jay@example.com'
    });
    console.log('User Created:', sampleUser);

    // ------------------------------------------
    // STEP B: Insert Mapped Data (Post with Reference & Embedding)
    // ------------------------------------------
    console.log('\nCreating a post linked to the user...');
    const samplePost = await Post.create({
      title: 'Getting Started with MongoDB',
      content: 'MongoDB is a powerful NoSQL database that allows flexible document structures...',
      authorId: sampleUser._id, // Mapping the 1-to-Many Reference
      tags: ['database', 'nosql', 'javascript'],
      comments: [ // Embedding 1-to-Few subdocuments directly
        { username: 'alice_dev', text: 'Great introduction! Helped me a lot.' },
        { username: 'bob_builds', text: 'Clear and concise examples.' }
      ]
    });
    console.log('Post Created Successfully.');

    // ------------------------------------------
    // STEP C: Query Embedded Data
    // ------------------------------------------
    console.log('\n==========================================');
    console.log('QUERY 1: Fetching Post & Embedded Comments');
    console.log('==========================================');
    
    // Because comments are embedded, we get them instantly in one single read operation
    const postWithComments = await Post.findById(samplePost._id);
    console.log(`Post Title: ${postWithComments.title}`);
    console.log(`Comments Count: ${postWithComments.comments.length}`);
    console.log('Comments Detail:', JSON.stringify(postWithComments.comments, null, 2));

    // ------------------------------------------
    // STEP D: Query by Reference (Filtering)
    // ------------------------------------------
    console.log('\n==========================================');
    console.log('QUERY 2: Finding All Posts Mapped to User ID');
    console.log('==========================================');
    
    // Finding all posts where the authorId matches our target user's ID
    const userPosts = await Post.find({ authorId: sampleUser._id });
    console.log(`Found ${userPosts.length} post(s) written by User ID: ${sampleUser._id}`);
    userPosts.forEach(p => console.log(` - Mapped Post Found: "${p.title}"`));

    // ------------------------------------------
    // STEP E: Populating the Reference (Simulating a Join)
    // ------------------------------------------
    console.log('\n==========================================');
    console.log('QUERY 3: Populating User Reference Data');
    console.log('==========================================');
    
    // .populate() tells Mongoose to look up the 'authorId' inside the 'User' collection
    // and swap out the plain ID with the actual user details automatically.
    const populatedPost = await Post.findById(samplePost._id).populate('authorId');
    console.log('Full Mapped Object Structure:');
    console.log(JSON.stringify(populatedPost, null, 2));

  } catch (error) {
    console.error('An error occurred during runtime execution:', error);
  } finally {
    // Gracefully disconnect from the database when finished
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB. Execution complete.');
  }
}

// Run the application
main();