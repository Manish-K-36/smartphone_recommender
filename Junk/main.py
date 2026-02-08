import pandas as pd
import requests
from bs4 import BeautifulSoup

Product_name, Prices, Description, Reviews = [], [], [], []

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

for i in range(1, 4):   # just 3 pages for test
    url = f"https://www.flipkart.com/search?q=mobiles+under+50000&page={i}"
    r = requests.get(url, headers=headers)
    soup = BeautifulSoup(r.text, "lxml")

    names = soup.find_all("div", class_="KzDlHZ")
    prices = soup.find_all("div", class_="Nx9bqj _4b5DiR")
    descs  = soup.find_all("ul", class_="G4BRas")
    reviews = soup.find_all("div", class_="XQDdHH")

    for n, p, d in zip(names, prices, descs):
        Product_name.append(n.text)
        Prices.append(p.text)
        Description.append(d.text)

    for r in reviews:
        Reviews.append(r.text)
# Create DataFrame
df = pd.DataFrame({
    "Product Name": Product_name,
    "Prices": Prices,
    "Description": Description,
    "Reviews": Reviews[:len(Product_name)]
})

# Show preview in terminal
print(df)

# Save to CSV for Excel / Database import
df.to_csv("D:/flipkart_mobiles_under_50000.csv", index=False, encoding="utf-8-sig")

print("✅ Data saved successfully to flipkart_mobiles_under_50000.csv")

