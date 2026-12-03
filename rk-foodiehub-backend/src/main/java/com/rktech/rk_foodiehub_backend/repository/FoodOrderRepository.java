package com.rktech.rk_foodiehub_backend.repository;

import com.rktech.rk_foodiehub_backend.entity.FoodOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodOrderRepository extends JpaRepository<FoodOrder, Long> {
    List<FoodOrder> findByUserIdOrderByOrderTimeDesc(Long userId);
    List<FoodOrder> findAllByOrderByOrderTimeDesc();
}