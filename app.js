if(process.env.NODE_ENV != "production"){
  require("dotenv").config();
}



const express = require("express");
const app = express();
const  mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');

const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const  listingRouter= require("./routes/listing.js");
const reviewsRoutes = require("./routes/reviews.js");
const userRouter = require("./routes/user.js");
 

//  const MONGO_URL ="mongodb://127.0.0.1:27017/wanderlust";
// const dbUrl = process.env.ATLASDB_URL;
// console.log("DB URL:", dbUrl);


// main()
//     .then(()=>{
//         console.log("connected to dbs");
//     })
//     .catch((err)=>{
//         console.log(err);
//     });
// async function main(){
//     await mongoose.connect(dbUrl);
    
// }


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));

app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


const dbUrl = process.env.ATLASDB_URL;

async function startServer() {
    try {
        await mongoose.connect(dbUrl);
        console.log("connected to dbs");

        const store = MongoStore.create({
            mongoUrl: dbUrl,
        });

        store.on("error", (err) => {
            console.log("SESSION STORE ERROR", err);
        });

        app.use(session({
            store,
            secret: process.env.SECRET,
            resave: false,
            saveUninitialized: false,
            cookie: {
                maxAge: 7 * 24 * 60 * 60 * 1000,
                httpOnly: true,
            },
        }));

        app.use(flash());

        app.use(passport.initialize());
        app.use(passport.session());

        passport.use(new LocalStrategy(User.authenticate()));
        passport.serializeUser(User.serializeUser());
        passport.deserializeUser(User.deserializeUser());

        app.use((req, res, next) => {
            res.locals.success = req.flash("success");
            res.locals.error = req.flash("error");
            res.locals.currUser = req.user;
            next();
        });

        app.use("/listings", listingRouter);
        app.use("/listings/:id/reviews", reviewsRoutes);
        app.use("/", userRouter);

        app.use((req, res, next) => {
            next(new ExpressError(404, "Page Not Found"));
        });

        app.use((err, req, res, next) => {
            console.log(err);
            res.status(err.statusCode || 500).render("listings/error", {
                message: err.message || "Something went wrong"
            });
        });

        app.listen(3000, () => {
            console.log("server is working");
        });

    } catch (err) {
        console.log("DB CONNECTION ERROR:", err);
    }
}

startServer();



// app.get("/demouser", async(req,res) =>{
//     let fakeUser = new  User({
//         email : "student@gamil.com",
//         username: "delta-student",
//     });
//     let registerUser = await User.register(fakeUser,"helloworld");
//     res.send(registerUser);
// })




// app.get("/testlisting", async (req,res)=>{
//    let sampleListing = new Listing({
//     title: "name",
//     description:"by the beatch",
//     price:1200,
//     location:"hyd",
//     country:"india"
//    });
//    await sampleListing.save();
//    console.log("sample was saved");
//    res.send("successfull");
// });


// app.use((err,req,res,next) =>{
//     let{statusCode = 500,message="some thing went wrong"} = err;
//     // res.status(statusCode).send(message);
//     res.status(statusCode).render("listings/error",{message}); 
// });


// app.listen(3000,() =>{
//     console.log("server is working");
// });