import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/hostel_maintenance', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('MongoDB connected successfully');
}).catch((error) => {
  console.log('MongoDB connection error:', error);
  // For demo purposes, we'll continue without MongoDB
  console.log('Continuing in demo mode without persistent database...');
});

// Schemas
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  rollNumber: { type: String, required: true, unique: true },
  roomNumber: { type: String, required: true },
  parentNumber: { type: String, required: true },
  studentNumber: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' }
}, { timestamps: true });

const wardenSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'warden' }
}, { timestamps: true });

const complaintSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  roomNumber: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
  images: [String],
  assignedTo: String,
  resolvedAt: Date,
  wardenNotes: String
}, { timestamps: true });

const leaveSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  leaveType: { type: String, required: true },
  emergencyContact: String,
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  wardenNotes: String,
  approvedAt: Date
}, { timestamps: true });

// Models
const Student = mongoose.model('Student', studentSchema);
const Warden = mongoose.model('Warden', wardenSchema);
const Complaint = mongoose.model('Complaint', complaintSchema);
const Leave = mongoose.model('Leave', leaveSchema);

// Demo data arrays (fallback when MongoDB is not available)
let studentsDemo = [];
let wardensDemo = [];
let complaintsDemo = [];
let leavesDemo = [];

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Student Registration
app.post('/api/student/register', async (req, res) => {
  try {
    const { name, department, email, rollNumber, roomNumber, parentNumber, studentNumber, password } = req.body;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    try {
      const student = new Student({
        name, department, email, rollNumber, roomNumber, parentNumber, studentNumber,
        password: hashedPassword
      });
      
      const savedStudent = await student.save();
      res.status(201).json({ message: 'Student registered successfully', studentId: savedStudent._id });
    } catch (dbError) {
      // Fallback to demo mode
      const student = {
        id: Date.now().toString(),
        name, department, email, rollNumber, roomNumber, parentNumber, studentNumber,
        password: hashedPassword,
        role: 'student'
      };
      studentsDemo.push(student);
      res.status(201).json({ message: 'Student registered successfully (demo mode)', studentId: student.id });
    }
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// Student Login
app.post('/api/student/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let student;
    try {
      student = await Student.findOne({ email });
    } catch {
      student = studentsDemo.find(s => s.email === email);
    }

    if (!student) {
      return res.status(400).json({ message: 'Student not found' });
    }

    const validPassword = await bcrypt.compare(password, student.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: student._id || student.id, email: student.email, role: 'student' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: student._id || student.id,
        name: student.name,
        email: student.email,
        role: 'student',
        roomNumber: student.roomNumber
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Warden Login
app.post('/api/warden/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Create default warden if it doesn't exist
    let warden;
    try {
      warden = await Warden.findOne({ email });
      if (!warden && email === 'warden@hostel.com') {
        const hashedPassword = await bcrypt.hash('warden123', 10);
        warden = new Warden({
          name: 'Hostel Warden',
          email: 'warden@hostel.com',
          password: hashedPassword
        });
        await warden.save();
      }
    } catch {
      warden = wardensDemo.find(w => w.email === email);
      if (!warden && email === 'warden@hostel.com') {
        const hashedPassword = await bcrypt.hash('warden123', 10);
        warden = {
          id: Date.now().toString(),
          name: 'Hostel Warden',
          email: 'warden@hostel.com',
          password: hashedPassword,
          role: 'warden'
        };
        wardensDemo.push(warden);
      }
    }

    if (!warden) {
      return res.status(400).json({ message: 'Warden not found' });
    }

    const validPassword = await bcrypt.compare(password, warden.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: warden._id || warden.id, email: warden.email, role: 'warden' },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: warden._id || warden.id,
        name: warden.name,
        email: warden.email,
        role: 'warden'
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Submit Complaint
app.post('/api/complaints', authenticateToken, upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const images = req.files ? req.files.map(file => file.filename) : [];
    
    let student;
    try {
      student = await Student.findById(req.user.id);
    } catch {
      student = studentsDemo.find(s => s.id === req.user.id);
    }

    const complaintData = {
      studentId: req.user.id,
      title,
      description,
      category,
      roomNumber: student?.roomNumber || 'Unknown',
      priority: priority || 'Medium',
      images,
      status: 'Pending'
    };

    try {
      const complaint = new Complaint(complaintData);
      const savedComplaint = await complaint.save();
      await savedComplaint.populate('studentId', 'name email roomNumber');
      
      io.emit('newComplaint', savedComplaint);
      res.status(201).json(savedComplaint);
    } catch {
      const complaint = {
        id: Date.now().toString(),
        ...complaintData,
        createdAt: new Date(),
        studentName: student?.name || 'Unknown'
      };
      complaintsDemo.push(complaint);
      
      io.emit('newComplaint', complaint);
      res.status(201).json(complaint);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit complaint', error: error.message });
  }
});

// Submit Leave Application
app.post('/api/leaves', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, reason, leaveType, emergencyContact } = req.body;
    
    const leaveData = {
      studentId: req.user.id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason,
      leaveType,
      emergencyContact,
      status: 'Pending'
    };

    try {
      const leave = new Leave(leaveData);
      const savedLeave = await leave.save();
      await savedLeave.populate('studentId', 'name email roomNumber');
      
      io.emit('newLeave', savedLeave);
      res.status(201).json(savedLeave);
    } catch {
      const student = studentsDemo.find(s => s.id === req.user.id);
      const leave = {
        id: Date.now().toString(),
        ...leaveData,
        createdAt: new Date(),
        studentName: student?.name || 'Unknown'
      };
      leavesDemo.push(leave);
      
      io.emit('newLeave', leave);
      res.status(201).json(leave);
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit leave application', error: error.message });
  }
});

// Get Student's Complaints
app.get('/api/student/complaints', authenticateToken, async (req, res) => {
  try {
    let complaints;
    try {
      complaints = await Complaint.find({ studentId: req.user.id }).populate('studentId', 'name email');
    } catch {
      complaints = complaintsDemo.filter(c => c.studentId === req.user.id);
    }
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
});

// Get Student's Leave Applications
app.get('/api/student/leaves', authenticateToken, async (req, res) => {
  try {
    let leaves;
    try {
      leaves = await Leave.find({ studentId: req.user.id }).populate('studentId', 'name email');
    } catch {
      leaves = leavesDemo.filter(l => l.studentId === req.user.id);
    }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leave applications', error: error.message });
  }
});

// Warden: Get All Complaints
app.get('/api/warden/complaints', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'warden') {
      return res.status(403).json({ message: 'Access denied' });
    }

    let complaints;
    try {
      complaints = await Complaint.find().populate('studentId', 'name email roomNumber').sort({ createdAt: -1 });
    } catch {
      complaints = complaintsDemo.map(c => {
        const student = studentsDemo.find(s => s.id === c.studentId);
        return { ...c, studentName: student?.name || 'Unknown', studentEmail: student?.email || 'Unknown' };
      });
    }
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
});

// Warden: Get All Leave Applications
app.get('/api/warden/leaves', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'warden') {
      return res.status(403).json({ message: 'Access denied' });
    }

    let leaves;
    try {
      leaves = await Leave.find().populate('studentId', 'name email roomNumber').sort({ createdAt: -1 });
    } catch {
      leaves = leavesDemo.map(l => {
        const student = studentsDemo.find(s => s.id === l.studentId);
        return { ...l, studentName: student?.name || 'Unknown', studentEmail: student?.email || 'Unknown' };
      });
    }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch leave applications', error: error.message });
  }
});

// Warden: Update Complaint Status
app.put('/api/warden/complaints/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'warden') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status, assignedTo, wardenNotes } = req.body;
    
    try {
      const updatedComplaint = await Complaint.findByIdAndUpdate(
        req.params.id,
        { 
          status, 
          assignedTo, 
          wardenNotes,
          ...(status === 'Resolved' && { resolvedAt: new Date() })
        },
        { new: true }
      ).populate('studentId', 'name email roomNumber');

      io.emit('complaintUpdated', updatedComplaint);
      res.json(updatedComplaint);
    } catch {
      const complaintIndex = complaintsDemo.findIndex(c => c.id === req.params.id);
      if (complaintIndex !== -1) {
        complaintsDemo[complaintIndex] = {
          ...complaintsDemo[complaintIndex],
          status,
          assignedTo,
          wardenNotes,
          ...(status === 'Resolved' && { resolvedAt: new Date() })
        };
        
        io.emit('complaintUpdated', complaintsDemo[complaintIndex]);
        res.json(complaintsDemo[complaintIndex]);
      } else {
        res.status(404).json({ message: 'Complaint not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to update complaint', error: error.message });
  }
});

// Warden: Update Leave Status
app.put('/api/warden/leaves/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'warden') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status, wardenNotes } = req.body;
    
    try {
      const updatedLeave = await Leave.findByIdAndUpdate(
        req.params.id,
        { 
          status, 
          wardenNotes,
          ...(status === 'Approved' && { approvedAt: new Date() })
        },
        { new: true }
      ).populate('studentId', 'name email roomNumber');

      io.emit('leaveUpdated', updatedLeave);
      res.json(updatedLeave);
    } catch {
      const leaveIndex = leavesDemo.findIndex(l => l.id === req.params.id);
      if (leaveIndex !== -1) {
        leavesDemo[leaveIndex] = {
          ...leavesDemo[leaveIndex],
          status,
          wardenNotes,
          ...(status === 'Approved' && { approvedAt: new Date() })
        };
        
        io.emit('leaveUpdated', leavesDemo[leaveIndex]);
        res.json(leavesDemo[leaveIndex]);
      } else {
        res.status(404).json({ message: 'Leave application not found' });
      }
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to update leave application', error: error.message });
  }
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});