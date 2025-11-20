import Message from "../models/Message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js"
export const getUsersForSidebar = async (req, res) => {
  try {
    const userId = req.user._id;

    // ✅ Find all users except the logged-in one
    const filteredUsers = await User.find({ _id: { $ne: userId } }).select("-password");

    // ✅ Store unseen message counts
    const unseenMessages = {};

    // ✅ For each user, count unseen messages
    const promises = filteredUsers.map(async (user) => {
      const messages = await Message.find({
        senderId: user._id,
        receiverId: userId,
        seen: false,
      });

      if (messages.length > 0) {
        unseenMessages[user._id] = messages.length;
      }
    });

    // ✅ Wait for all message lookups to finish
    await Promise.all(promises);

    // ✅ Send final response
    res.json({ success: true, users: filteredUsers, unseenMessages });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
export const getMessages = async (req, res) => {
  try {
    // 1️⃣ Get the ID of the user you are chatting with
    const { id: selectedUserId } = req.params; // from URL: /messages/:id

    // 2️⃣ Get the logged-in user’s ID
    const myId = req.user._id;

    // 3️⃣ Find all messages between these two users
    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: selectedUserId },
        { senderId: selectedUserId, receiverId: myId },
      ],
    });

    // 4️⃣ Mark all messages *from the other user* as seen
    await Message.updateMany(
      { senderId: selectedUserId, receiverId: myId, seen: false },
      { seen: true }
    );

    // 5️⃣ Send messages to frontend
    res.json({ success: true, messages });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};
export const markMessageAsSeen = async (req, res) => {
  try {
    const { id } = req.params; // message ID from URL

    // ✅ Update the message’s 'seen' status to true
    await Message.findByIdAndUpdate(id, { seen: true });

    // ✅ Send success response
    res.json({ success: true, message: "Message marked as seen" });
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    let imageUrl = "";

    // Upload image if provided
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    // Create and save message
    const newMessage = await Message.create({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    // Return success
    res.json({ success: true, newMessage });
  } catch (error) {
    console.error("Error sending message:", error.message);
    res.json({ success: false, message: error.message });
  }
};
