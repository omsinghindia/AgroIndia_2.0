const expert = require('../models/experts_registration');
const expert_message = require('../models/expert_message');
const { normalizeExpertEmail, normalizeExpertRoomId } = require('../utils/expertChat');
const { appendExpertRoomMessage, findRoomMessages } = require('../services/expertMessageService');
const { getIo } = require('../config/chat_sockets');

module.exports.registration = async function (req, res) {
    try {
        expert.findOne({ Email: normalizeExpertEmail(req.body.Email) }, async function (err, expert_present) {
            if (err) {
                console.log(err);
                return res.json({
                    error: "Something went wrong",
                    status: "error"
                });
            }
            if (expert_present) {
                return res.json({
                    status: "error",
                    error: "Expert allready present"
                });
            }
            else {
                const body = {
                    ...req.body,
                    Email: normalizeExpertEmail(req.body.Email),
                };
                const newdata = await expert.create(body);
                return res.json({
                    status: "ok",
                    result: "Congratulation"
                })
            }


        })

    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

module.exports.expertlogin = function (req, res) {
    try {

        const loginEmail = String(req.body.Email || '').trim();
        expert.findOne({ Email: loginEmail }).collation({ locale: 'en', strength: 2 }).exec(function (err, expert_data) {
            if (err) {
                console.log(err);
                return res.json({
                    error: "Something went wrong",
                    status: "error"
                });
            }
            if (!expert_data) {
                return res.json({
                    error: "Invalid email or password",
                    status: "error"
                });
            }
            else if (expert_data.Password == req.body.Password) {
                const o =
                    typeof expert_data.toObject === "function"
                        ? expert_data.toObject()
                        : { ...expert_data };
                delete o.Password;
                o.Email = normalizeExpertEmail(o.Email);
                return res.json(o);
            }
            else {
                return res.json({
                    error: "Please enter valid password",
                    status: "error"
                });
            }
        })

    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

module.exports.list_of_experts = function (req, res) {
    try {

        expert.find({}, "Email Name Field AvatarUrl", function (err, list) {
            if (err) {
                console.log(err);
                return res.json({
                    error: "Something went wrong",
                    status: "error"
                })
            }
            else {
                const normalized = (list || []).map((x) => ({
                    _id: x._id,
                    Name: x.Name,
                    Email: normalizeExpertEmail(x.Email),
                    Field: x.Field || "",
                    AvatarUrl: x.AvatarUrl || "",
                }));
                return res.json(normalized);
            }
        })
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

module.exports.list_of_farmers = function (req, res) {
    try {
        expert_message.distinct("Farmerid", { expert_email: req.params.Email }, function (err, data) {
            if (err) {
                console.log(err);
                return res.json({
                    error: "Something went wrong",
                    status: "error"
                })
            }
            else {
                return res.json(data);
            }
        })
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

/** Grouped by room — latest message first per conversation */
module.exports.conversations = async function (req, res) {
    try {
        const email = normalizeExpertEmail(decodeURIComponent(String(req.params.email || "")));
        if (!email) {
            return res.status(400).json({ error: "email required" });
        }
        const rows = await expert_message.aggregate([
            {
                $match: {
                    $expr: {
                        $eq: [
                            { $toLower: { $trim: { input: { $ifNull: ["$expert_email", ""] } } } },
                            email,
                        ],
                    },
                },
            },
            { $sort: { time: -1 } },
            {
                $group: {
                    _id: { $ifNull: ["$Farmer_number", "$roomid"] },
                    lastMsg: { $first: "$$ROOT" },
                    messageCount: { $sum: 1 },
                },
            },
            { $sort: { "lastMsg.time": -1 } },
        ]);
        const out = rows.map((r) => ({
            roomid: normalizeExpertRoomId(r.lastMsg.roomid || ""),
            Farmer_number: r.lastMsg.Farmer_number,
            last_content: r.lastMsg.content,
            last_time: r.lastMsg.time,
            last_from: r.lastMsg.From,
            messageCount: r.messageCount,
        }));
        return res.json(out);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

/** Load thread history (works when Socket.IO is disconnected). */
module.exports.roomMessages = async function (req, res) {
    try {
        const roomid = decodeURIComponent(String(req.params.roomid || ""));
        if (!roomid) {
            return res.status(400).json({ error: "roomid required" });
        }
        const messages = await findRoomMessages(roomid);
        return res.json(messages);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Something went wrong" });
    }
};

/** Persist expert chat message when client cannot use Socket.IO (REST fallback). */
module.exports.sendExpertMessage = async function (req, res) {
    try {
        const body = req.body || {};
        if (!body.content && body.content !== 0) {
            return res.status(400).json({ error: "content required" });
        }
        const { rid, messages } = await appendExpertRoomMessage(body);
        const io = getIo();
        if (io) {
            io.to(rid).emit("get-roommessages", messages);
        }
        return res.json({ ok: true, messages });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Something went wrong" });
    }
};