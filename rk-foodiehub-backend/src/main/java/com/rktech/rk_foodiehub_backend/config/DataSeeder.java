package com.rktech.rk_foodiehub_backend.config;

import com.rktech.rk_foodiehub_backend.entity.FoodItem;
import com.rktech.rk_foodiehub_backend.repository.FoodItemRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final FoodItemRepository foodItemRepository;

    public DataSeeder(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    @Override
    public void run(String... args) {
        if (foodItemRepository.count() == 0) {
            List<FoodItem> sampleFoods = List.of(
                createFood("Hyderabadi Chicken Dum Biryani", "Aromatic basmati rice slow-cooked with marinated chicken and spices", 249.0, "Biryani", "Nizam's Kitchen", "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500", false),
                createFood("Chicken Ghee Roast with Malabar Paratha", "Fiery Mangalorean ghee roast paired with 2 flaky Malabar parathas", 279.0, "Main Course", "Coastal Spice", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500", false),
                createFood("Paneer Butter Masala", "Rich creamy tomato gravy with soft cottage cheese cubes", 199.0, "Main Course", "Udupi Grand", "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500", true),
                createFood("Crispy Chicken 65", "Deep-fried spicy South Indian chicken starter with curry leaves", 169.0, "Starters", "Nizam's Kitchen", "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=500", false),
                createFood("Classic Veg Burger & Fries", "Loaded veggie patty burger with peri-peri french fries", 149.0, "Fast Food", "Burger Bay", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", true),
                createFood("Chocolate Brownie Sundae", "Warm walnut brownie topped with vanilla ice cream and hot fudge", 129.0, "Desserts", "Sweet Cravings", "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=500", true)
            );
            foodItemRepository.saveAll(sampleFoods);
            System.out.println("✅ Sample Food Items Loaded into RK FoodieHub DB!");
        }
    }

    private FoodItem createFood(String name, String desc, Double price, String category, String restaurant, String img, Boolean isVeg) {
        FoodItem item = new FoodItem();
        item.setName(name);
        item.setDescription(desc);
        item.setPrice(price);
        item.setCategory(category);
        item.setRestaurantName(restaurant);
        item.setImageUrl(img);
        item.setIsVeg(isVeg);
        item.setIsAvailable(true);
        return item;
    }
}