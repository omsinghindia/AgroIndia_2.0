const mongoose = require("mongoose");
const admin_details = require("../models/admin_details");
const farmer_info = require("../models/farmer_info");
const category = ["SC", "ST", "OBC", "EWS", "GENERAL"];
const bill = require('../models/bill');
const dashboardDemo = require("../config/dashboardDemoData");
const upMapDistrictTemplate = require("../config/upMapDistricts");

//Admin login
module.exports.login = function (req, res) {
    const username = (req.body.Username && String(req.body.Username).trim()) || "";
    const password =
      req.body.Password != null ? String(req.body.Password).trim() : "";
    if (username && password) {
        try {
            if (mongoose.connection.readyState !== 1) {
                return res.status(503).json({
                    status: "error",
                    error:
                        "Database is not connected. Start MongoDB (e.g. mongod on 27017) or set MONGODB_URI, then restart the server.",
                });
            }
            admin_details.findOne({ Username: username }, function (err, user) {
                if (err) {
                    console.error(err);
                    return res.json({
                        status: "error",
                        error: "Database error, check server logs."
                    });
                }
                if (!user) {
                    return res.json({
                        status: "error",
                        error: "User is not found!!!"
                    });
                }
                else {
                    const stored = user.Password != null ? String(user.Password).trim() : "";
                    if (password === stored) {
                        var userobg = user.toObject();
                        delete userobg.Password;
                        return res.status(200).json(userobg);
                    }
                    else {
                        return res.json({
                            error: "Password is incorrect!!!",
                            status: "error"
                        });
                    }
                }
            });
        } catch (error) {
            return res.json({
                status: "error",
                error: "Something went wrong please try after some time !!!"
            });
        }
    }
    else {
        return res.json({
            error: "Some problem in required Fields!!!",
            status: "error"
        });
    }
}

//API to find farmers from their ID
module.exports.findfarmerbyid = function (req, res) {
    try {

        farmer_info.findOne({ Farmerid: req.params.Farmerid }, function (err, farmer) {
            if (!farmer) {
                return res.json({
                    status: "error",
                    error: "Unable to find farmer !!!"
                });
            }
            else {
                var farmerObj = farmer.toObject();
                delete farmerObj.Password;
                return res.json(farmerObj);
            }
        })
    } catch (error) {
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time !!!"
        });
    }
};

//API to find farmers from their Mobilenumber
module.exports.findfarmerbymobilenum = function (req, res) {
    try {

        farmer_info.findOne({ Mobilenum: req.params.Mobilenum }, function (err, farmer) {
            if (!farmer) {
                return res.json({
                    status: "error",
                    error: "Unable to find farmer !!!"
                });
            }
            else {
                var farmerObj = farmer.toObject();
                delete farmerObj.Password;
                return res.json(farmerObj);
            }
        })
    } catch (error) {
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time !!!"
        });
    }
};

//More information about farmer

module.exports.farmerinformation = function (req, res) {
    try {

        farmer_info.findOne({ Farmerid: req.params.Farmerid }, function (err, farmerdata) {
            if (err) {
                console.log(err);
                return res.json({
                    status: "error",
                    error: "Something went wrong"
                })
            }
            if (!farmerdata) {
                return res.json({
                    status: "error",
                    error: "Farmer not found"
                });
            }
            var o = farmerdata.toObject();
            delete o.Password;
            return res.json(o);
        })
    }
    catch (err) {
        console.log(err)
        return res.json({
            status: "error",
            error: "Something went wrong"
        })
    }
}



//API to find farmers from their adharnumber
module.exports.findfarmerbyadharnum = function (req, res) {
    try {

        farmer_info.findOne({ Adharnum: req.params.Adharnum }, function (err, farmer) {
            if (!farmer) {
                return res.json({
                    status: "error",
                    error: "Unable to find farmer !!!"
                });
            }
            else {
                var farmerObj = farmer.toObject();
                delete farmerObj.Password;
                return res.json(farmerObj);
            }
        })
    } catch (error) {
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time !!!"
        });
    }
};

//API to get details of all farmers
module.exports.findallfarmers = function (req, res) {
    try {

        farmer_info.find({ Fake: { $ne: true } }, "Farmerid Name Mobilenum District Taluka Village Category Farmertype", function (err, farmer) {
            if (err) {
                return res.json({
                    status: "error",
                    error: "Unable to load farmers"
                });
            }
            return res.json(farmer || []);
        })
    } catch (error) {
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time !!!"
        });
    }
}

function escapeRegexForSearch(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Smart search / browse: query name, farmer id, or exact 10-digit mobile / 12-digit Aadhaar
module.exports.searchfarmers = function (req, res) {
    try {
        var q = req.query.q != null ? String(req.query.q).trim() : "";
        var selectFields = "Farmerid Name Mobilenum District Taluka Village Category Farmertype";
        var baseFilter = { Fake: { $ne: true } };

        if (!q) {
            farmer_info.find(baseFilter)
                .select(selectFields)
                .sort({ updatedAt: -1 })
                .limit(400)
                .lean()
                .exec(function (err, farmers) {
                    if (err) {
                        return res.json({ status: "error", error: "Database error" });
                    }
                    return res.json(farmers || []);
                });
            return;
        }

        var orConditions = [
            { Name: { $regex: escapeRegexForSearch(q), $options: "i" } },
            { Farmerid: { $regex: escapeRegexForSearch(q), $options: "i" } },
        ];
        var digitsOnly = q.replace(/\D/g, "");
        if (/^\d{10}$/.test(digitsOnly)) {
            orConditions.push({ Mobilenum: Number(digitsOnly) });
        }
        if (/^\d{12}$/.test(digitsOnly)) {
            orConditions.push({ Adharnum: Number(digitsOnly) });
        }

        farmer_info.find({ $and: [baseFilter, { $or: orConditions }] })
            .select(selectFields)
            .limit(200)
            .lean()
            .exec(function (err, farmers) {
                if (err) {
                    return res.json({ status: "error", error: "Database error" });
                }
                return res.json(farmers || []);
            });
    } catch (e) {
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time !!!"
        });
    }
};

//API to find farmers by area and category
module.exports.findmanyfarmers = function (req, res) {
    try {
        if(req.params.District == "0" && req.params.Taluka == "0" && req.params.village == "0" && req.params.Category == "0" && req.params.Farmertype == "0")
        {
            farmer_info.find({}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
        else if(req.params.Taluka == 0 && req.params.village == 0 && req.params.Category == 0 && req.params.Farmertype == 0)
        {
            farmer_info.find({District : req.params.District}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
        else if((req.params.village == 0) && (req.params.Category == 0) && (req.params.Farmertype == 0))
        {
            // console.log("vk")
            farmer_info.find({District : req.params.District, Taluka : req.params.Taluka}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
        else if(req.params.Category == 0 && req.params.Farmertype == 0)
        {
            farmer_info.find({District : req.params.District, Taluka : req.params.Taluka ,Village : req.params.Village}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
        else if(req.params.Farmertype == 0)
        {
            farmer_info.find({District : req.params.District, Taluka : req.params.Taluka ,Village : req.params.Village, Category : req.params.Category}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
        else{
            farmer_info.find({District : req.params.District, Taluka : req.params.Taluka ,Village : req.params.Village, Category : req.params.Category, Farmertype : req.params.Farmertype}, "Farmerid Name", function (err, farmers) {
                /////////////////////////////////////////////////////here we need to send selected information  
                if (!farmers) {
                    return res.json({
                        status: "error",
                        error: "Unable to find farmer !!!"
                    });
                }
                else {
                    return res.json(farmers);
                }
            })
        }
    }
    catch (err) {
        console.log(err);
        return res.json({
            status: "error",
            error: "Something went wrong please try again after some time"
        })
    };
}


////////////////////////////////////////////////Regeistration details for admin home page///////////////////////////////////////////////
//Rejistered farmers details for admin home page  
module.exports.registeredfarmerdetails = async function (req, res) {
    try {
        let Totalregisteredfarmers = await farmer_info.count();
        let TotalSCfarmers = await farmer_info.count({ Category: "SC" });
        let TotalSTfarmers = await farmer_info.count({ Category: "ST" });
        let TotalOBCfarmers = await farmer_info.count({ Category: "OBC" });
        let TotalEWSfarmers = await farmer_info.count({ Category: "EWS" });
        let TotalGENERALfarmers = await farmer_info.count({ Category: "GENERAL" });

        return res.json({
            registeredfarmers: Totalregisteredfarmers,
            SCfarmers: TotalSCfarmers,
            STfarmers: TotalSTfarmers,
            OBCfarmers: TotalOBCfarmers,
            EWSfarmers: TotalEWSfarmers,
            GENERALfarmers: TotalGENERALfarmers,
        })
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong please try again after some time",
            sattus: "error"
        })
    }
}

//Registered farmers details for admin home page district wise
module.exports.districtwise = async function (req, res) {
    try {
        let districts = await farmer_info.distinct("District")
        let data = []
        let highest = [

        ]
        for (let i = 0; i < districts.length; i++) {
            p = {

            }
            p['District'] = districts[i];

            for (let j = 0; j < 5; j++) {
                let info = await farmer_info.count({ District: districts[i], Category: category[j] });
                p[category[j]] = info;
                if(i==0)
                {
                    temp ={}
                    temp["Category"] = category[j]
                    temp["Registered_Farmers"] = info
                    temp["District"] = districts[i]
                    highest.push(temp)
                }
                else
                {
                    if(highest[j]["Registered_Farmers"] < info)
                    {
                        highest[j]["District"] = districts[i]
                        highest[j]["Registered_Farmers"] = info
                    }
                }
            }
            if(districts[i] == req.params.District){
                data.push(p);
            }
        }
        return res.json({data,highest});
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

//Registered farmers details for admin home page talukawise
module.exports.talukawise = async function (req, res) {
    try {
        let taluka = await farmer_info.distinct("Taluka", { District: req.params.District });
        let data = []
        let highest = [

        ]
        for (let i = 0; i < taluka.length; i++) {
            p = {

            }
            p['Taluka'] = taluka[i];

            for (let j = 0; j < 5; j++) {
                let info = await farmer_info.count({ District: req.params.District, Taluka: taluka[i], Category: category[j] });
                p[category[j]] = info;
                if(i==0)
                {
                    temp ={}
                    temp["Category"] = category[j]
                    temp["Registered_Farmers"] = info
                    temp["Taluka"] = taluka[i]
                    highest.push(temp)
                }
                else
                {
                    if(highest[j]["Registered_Farmers"] < info)
                    {
                        highest[j]["Taluka"] = taluka[i]
                        highest[j]["Registered_Farmers"] = info
                    }
                }
            }
            if(taluka[i] ==req.params.Taluka)
            {
                data.push(p);
            }
        }
        return res.json({data,highest});
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

//Registered farmers details for admin home page village wise
module.exports.villagewise = async function (req, res) {
    try {
        let village = await farmer_info.distinct("Village", { District: req.params.District , Taluka : req.params.Taluka });
        let data = []
        let highest = [

        ]
        for (let i = 0; i < village.length; i++) {
            p = {

            }
            p['Village'] = village[i];

            for (let j = 0; j < 5; j++) {
                let info = await farmer_info.count({ District: req.params.District, Taluka:req.params.Taluka , Village : village[i], Category: category[j] });
                p[category[j]] = info;

                if(i==0)
                {
                    temp ={}
                    temp["Category"] = category[j]
                    temp["Registered_Farmers"] = info
                    temp["Village"] = village[i]
                    highest.push(temp)
                }
                else
                {
                    if(highest[j]["Registered_Farmers"] < info)
                    {
                        highest[j]["Village"] = village[i]
                        highest[j]["Registered_Farmers"] = info
                    }
                }

            }

            if(village[i] == req.params.Village)
            {
                data.push(p);

            }
        }
        return res.json({data,highest});
    }
    catch (err) {
        console.log(err);
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

//analysis of farmers registration
module.exports.analysis = async function(req,res)
{
    if(req.params.Taluka == 0 && req.params.Village == 0)
    {
        try {
            let districts = await farmer_info.distinct("District")
            let data = []
            let highest = [
    
            ]
            for (let i = 0; i < districts.length; i++) {
                p = {
    
                }
                p['District'] = districts[i];
    
                for (let j = 0; j < 5; j++) {
                    let info = await farmer_info.count({ District: districts[i], Category: category[j] });
                    p[category[j]] = info;
                    if(i==0)
                    {
                        temp ={}
                        temp["Category"] = category[j]
                        temp["Registered_Farmers"] = info
                        temp["District"] = districts[i]
                        highest.push(temp)
                    }
                    else
                    {
                        if(highest[j]["Registered_Farmers"] < info)
                        {
                            highest[j]["District"] = districts[i]
                            highest[j]["Registered_Farmers"] = info
                        }
                    }
                }
                if(districts[i] == req.params.District){
                    data.push(p);
                }
            }
            return res.json({data,highest});
        }
        catch (err) {
            console.log(err);
            return res.json({
                error: "Something went wrong",
                status: "error"
            })
        }
    }
    else if(req.params.Village == 0)
    {
        try {
            let taluka = await farmer_info.distinct("Taluka", { District: req.params.District });
            let data = []
            let highest = [
    
            ]
            for (let i = 0; i < taluka.length; i++) {
                p = {
    
                }
                p['Taluka'] = taluka[i];
    
                for (let j = 0; j < 5; j++) {
                    let info = await farmer_info.count({ District: req.params.District, Taluka: taluka[i], Category: category[j] });
                    p[category[j]] = info;
                    if(i==0)
                    {
                        temp ={}
                        temp["Category"] = category[j]
                        temp["Registered_Farmers"] = info
                        temp["Taluka"] = taluka[i]
                        highest.push(temp)
                    }
                    else
                    {
                        if(highest[j]["Registered_Farmers"] < info)
                        {
                            highest[j]["Taluka"] = taluka[i]
                            highest[j]["Registered_Farmers"] = info
                        }
                    }
                }
                if(taluka[i] ==req.params.Taluka)
                {
                    data.push(p);
                }
            }
            return res.json({data,highest});
        }
        catch (err) {
            console.log(err);
            return res.json({
                error: "Something went wrong",
                status: "error"
            })
        }
    }
    else
    {
        try {
            let village = await farmer_info.distinct("Village", { District: req.params.District , Taluka : req.params.Taluka });
            let data = []
            let highest = [
    
            ]
            for (let i = 0; i < village.length; i++) {
                p = {
    
                }
                p['Village'] = village[i];
    
                for (let j = 0; j < 5; j++) {
                    let info = await farmer_info.count({ District: req.params.District, Taluka:req.params.Taluka , Village : village[i], Category: category[j] });
                    p[category[j]] = info;
    
                    if(i==0)
                    {
                        temp ={}
                        temp["Category"] = category[j]
                        temp["Registered_Farmers"] = info
                        temp["Village"] = village[i]
                        highest.push(temp)
                    }
                    else
                    {
                        if(highest[j]["Registered_Farmers"] < info)
                        {
                            highest[j]["Village"] = village[i]
                            highest[j]["Registered_Farmers"] = info
                        }
                    }
    
                }
    
                if(village[i] == req.params.Village)
                {
                    data.push(p);
    
                }
            }
            return res.json({data,highest});
        }
        catch (err) {
            console.log(err);
            return res.json({
                error: "Something went wrong",
                status: "error"
            })
        }

    }
}

module.exports.mapdata = async function(req,res)
{
    try{
        let data = upMapDistrictTemplate.map((r) => ({ ...r }));
        if(req.params.Category != "All")
        {

            for(let i = 0;i< data.length ;i++)
            {
                let count = await farmer_info.count({Category : req.params.Category , District : data[i].District});
                data[i].value = count;
            }
            return res.json(data)
        }
        else{
            for(let i = 0;i< data.length ;i++)
            {
                let count = await farmer_info.count({District : data[i].District});
                data[i].value = count;
            }
            return res.json(data)
        }
    }
    catch(err)
    {
        console.log(err)
        return res.json({
            error: "Something went wrong",
            status: "error"
        })
    }
}

function buildLastSixMonthsTrend(aggregateRows) {
    const now = new Date();
    const out = [];
    for (let i = 5; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const m = d.getMonth() + 1;
        const row = aggregateRows.find((r) => r._id.y === y && r._id.m === m);
        out.push({
            label: d.toLocaleString("en-IN", { month: "short", year: "numeric" }),
            year: y,
            month: m,
            count: row ? row.count : 0,
        });
    }
    return out;
}

module.exports.dashboardInsights = async function (req, res) {
    try {
        const totalFarmers = await farmer_info.count();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthly = await farmer_info.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.y": 1, "_id.m": 1 } },
        ]);

        const byDistrict = await farmer_info.aggregate([
            { $match: { District: { $exists: true, $nin: [null, ""] } } },
            { $group: { _id: "$District", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
        ]);

        const districtsWithFarmers = await farmer_info.distinct("District");
        const activeDistrictCount = districtsWithFarmers.filter((d) => d && String(d).trim()).length;

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        let thisMonthRegistrations = await farmer_info.count({ createdAt: { $gte: startOfMonth } });

        let syntheticPreview = false;
        let trend = buildLastSixMonthsTrend(monthly);
        let topDistricts = byDistrict.map((d) => ({
            district: d._id,
            count: d.count,
        }));

        if (totalFarmers === 0) {
            syntheticPreview = true;
            trend = dashboardDemo.demoRegistrationTrend();
            topDistricts = dashboardDemo.demoTopDistricts();
            thisMonthRegistrations = trend[trend.length - 1]?.count ?? 0;
        }

        return res.json({
            totalFarmers,
            activeDistrictCount,
            thisMonthRegistrations,
            trend,
            topDistricts,
            syntheticPreview,
            generatedAt: new Date().toISOString(),
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            error: "Something went wrong",
            status: "error",
        });
    }
};