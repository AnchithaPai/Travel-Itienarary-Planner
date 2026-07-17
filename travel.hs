costPerDay :: Float
costPerDay = 3000.0

transportOptions :: [(String, String)]
transportOptions = [
    ("Bali", "Scooters, Taxis"),
    ("Goa", "Bike Rentals, Rickshaws"),
    ("Jaipur", "Metro, Rickshaws, Uber"),
    ("Manali", "Local Taxis, Buses"),
    ("Agra", "Metro, Rickshaws, Uber"),
    ("Varanasi", "Metro, Rickshaws, Uber"),
    ("Mumbai", "Metro, Rickshaws, Uber"),
    ("Delhi", "Metro, Rickshaws, Uber"),
    ("Udaipur", "Metro, Rickshaws, Uber"),
    ("Hyderabad", "Auto, Local taxis, Buses"),
    ("Mysore", "Metro, Rickshaws, Uber"),
    ("Pondicherry", "Metro, Rickshaws, Uber"),
    ("Ooty", "Metro, Rickshaws, Uber"),
    ("LehLadakh", "Metro, Rickshaws, Uber")
  ]

attractionsList :: [(String, [String])]
attractionsList = [
    ("Bali", ["Ubud Monkey Forest", "Tegallalang Rice Terrace", "Tanah Lot Temple"]),
    ("Goa", ["Baga Beach", "Fort Aguada", "Dudhsagar Falls"]),
    ("Jaipur", ["Hawa Mahal", "Amber Fort", "City Palace"]),
    ("Manali", ["Solang Valley", "Hadimba Temple", "Rohtang Pass"]),
    ("Agra", ["Taj Mahal", "Agra Fort", "Mehtab Bagh"]),
    ("Varanasi", ["Kasi Vishwanath Temple", "Assi Ghat", "Ganga Aarti Ceremony"]),
    ("Mumbai", ["Gateway of India", "Elephant Caves", "Marine Drive"]),
    ("Delhi", ["Red Fort", "India Gate", "Qutub Minar"]),
    ("Udaipur", ["City Palace", "Jag Mandir", "Sajjangarh Monsoon Palace"]),
    ("Hyderabad", ["Charminar", "Golkonda Fort", "Local Shopping"]),
    ("Mysore", ["Mysore Palace", "Chamundi Hills", "Mysore Zoo"]),
    ("Pondicherry", ["Promenade Beach", "Auroville", "Paradise Beach"]),
    ("Ooty", ["Ooty Lake", "Doddabetta Peak", "Rose Garden", "Nilgiri Railway"]),
    ("LehLadakh", ["Pangong Lake", "Nubra Valley", "Thiksey Monastery"])
  ]

defaultAttractions = ["Explore local landmarks", "Visit city museums", "Check city parks"]
defaultTransport = "Public Transport, Cabs, Car Rentals"

lookupValue :: Eq a => a -> [(a, b)] -> Maybe b
lookupValue _ [] = Nothing
lookupValue key ((k, v):xs)
  | key == k  = Just v
  | otherwise = lookupValue key xs

planTrip :: String -> Float -> (Int, Float, [String], String)
planTrip dest budget =
  let days = floor (budget / costPerDay)
      trans = case lookupValue dest transportOptions of
                Just t -> t
                Nothing -> defaultTransport
      spots = case lookupValue dest attractionsList of
                Just s -> s
                Nothing -> defaultAttractions
  in (days, costPerDay, spots, trans)

main :: IO ()
main = do
  putStrLn "Enter destination:"
  dest <- getLine
  putStrLn "Enter budget (INR):"
  budgetStr <- getLine
  let budget = read budgetStr :: Float
  let (days, cost, spots, transport) = planTrip dest budget
  putStrLn ("Duration: " ++ show days ++ " days")
  putStrLn ("Cost per day: " ++ show cost ++ " INR")
  putStrLn "Attractions:"
  mapM_ (\s -> putStrLn (" - " ++ s)) spots
  putStrLn ("Transport: " ++ transport)
