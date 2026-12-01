
package com.campusfind.repository;

import com.campusfind.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {

    // Student website: Show only active items
    @Query("SELECT i FROM Item i WHERE i.status IS NULL OR i.status = 'ACTIVE'")
    List<Item> findActiveItems();

}
