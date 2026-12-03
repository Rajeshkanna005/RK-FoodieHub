package com.rktech.rk_foodiehub_backend.service;

import com.rktech.rk_foodiehub_backend.entity.FoodItem;
import com.rktech.rk_foodiehub_backend.repository.FoodItemRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FoodItemService {

    private final FoodItemRepository foodItemRepository;

    public FoodItemService(FoodItemRepository foodItemRepository) {
        this.foodItemRepository = foodItemRepository;
    }

    public FoodItem addFoodItem(FoodItem foodItem) {
        return foodItemRepository.save(foodItem);
    }

    public List<FoodItem> getAllFoodItems() {
        return foodItemRepository.findAll();
    }

    public List<FoodItem> getFoodByCategory(String category) {
        return foodItemRepository.findByCategoryIgnoreCase(category);
    }

    public List<FoodItem> searchFood(String keyword) {
        return foodItemRepository.findByNameContainingIgnoreCase(keyword);
    }

    public List<FoodItem> filterByVeg(Boolean isVeg) {
        return foodItemRepository.findByIsVeg(isVeg);
    }

    public void deleteFoodItem(Long id) {
        foodItemRepository.deleteById(id);
    }
}