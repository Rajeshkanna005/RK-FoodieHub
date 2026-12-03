package com.rktech.rk_foodiehub_backend.repository;

import com.rktech.rk_foodiehub_backend.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {

    List<FoodItem> findByCategoryIgnoreCase(String category);

    List<FoodItem> findByNameContainingIgnoreCase(String keyword);

    List<FoodItem> findByIsVeg(Boolean isVeg);
}