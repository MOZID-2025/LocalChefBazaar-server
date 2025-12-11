const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;

//middleware
app.use(express.json());
app.use(cors());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@project-1.3gjxivd.mongodb.net/?appName=Project-1`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db = client.db("Local_Chef_Bazaar_db");
    const mealsCollection = db.collection("meals");
    const reviewsCollection = db.collection("reviews");
    const favoritesCollection = db.collection("favorites");
    const orderCollection = db.collection("order");

    //reviews API
    app.get("/reviews", async (req, res) => {
      const result = await reviewsCollection.find().toArray();
      res.send(result);
    });

    app.post("/reviews", async (req, res) => {
      const reviews = req.body;
      const result = await reviewsCollection.insertOne(reviews);
      res.send(result);
    });

    //meals API
    app.get("/meals", async (req, res) => {
      const result = await mealsCollection.find().toArray();
      console.log(result);
      res.send(result);
    });

    app.post("/meals", async (req, res) => {
      const meals = req.body;
      const result = await mealsCollection.insertOne(meals);
      res.send(result);
    });

    //single meals
    app.get("/meals/:id", async (req, res) => {
      const { id } = req.params;
      const result = await mealsCollection.findOne({ _id: new ObjectId(id) });
      res.send({
        success: true,
        result,
      });
    });

    app.post("/meals/:id/reviews", async (req, res) => {
      const mealId = req.params.id;
      const newReview = req.body;
      newReview.id = Date.now().toString();
      newReview.date = new Date().toISOString().split("T")[0];

      const updatedMeal = await Meal.findByIdAndUpdate(
        mealId,
        { $push: { reviews: newReview } },
        { new: true }
      );

      res.json(updatedMeal);
    });

    //single meals order API
    app.get("/order/:id", async (req, res) => {
      const { id } = req.params;
      const result = await mealsCollection.findOne({ _id: new ObjectId(id) });
      res.send({
        success: true,
        result,
      });
    });

    //order API
    app.post("/order", async (req, res) => {
      const order = req.body;
      const result = await orderCollection.insertOne(order);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("LocalChefBazaar");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
