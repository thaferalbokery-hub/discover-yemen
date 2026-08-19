import json
import logging
from typing import List, Optional

from datetime import datetime, date

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from services.app_roles import App_rolesService

# Set up logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/entities/app_roles", tags=["app_roles"])


# ---------- Pydantic Schemas ----------
class App_rolesData(BaseModel):
    """Entity data schema (for create/update)"""
    user_email: str
    role: str
    governorate_id: int = None
    is_active: bool = None


class App_rolesUpdateData(BaseModel):
    """Update entity data (partial updates allowed)"""
    user_email: Optional[str] = None
    role: Optional[str] = None
    governorate_id: Optional[int] = None
    is_active: Optional[bool] = None


class App_rolesResponse(BaseModel):
    """Entity response schema"""
    id: int
    user_email: str
    role: str
    governorate_id: Optional[int] = None
    is_active: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class App_rolesListResponse(BaseModel):
    """List response schema"""
    items: List[App_rolesResponse]
    total: int
    skip: int
    limit: int


class App_rolesBatchCreateRequest(BaseModel):
    """Batch create request"""
    items: List[App_rolesData]


class App_rolesBatchUpdateItem(BaseModel):
    """Batch update item"""
    id: int
    updates: App_rolesUpdateData


class App_rolesBatchUpdateRequest(BaseModel):
    """Batch update request"""
    items: List[App_rolesBatchUpdateItem]


class App_rolesBatchDeleteRequest(BaseModel):
    """Batch delete request"""
    ids: List[int]


# ---------- Routes ----------
@router.get("", response_model=App_rolesListResponse)
async def query_app_roless(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Query app_roless with filtering, sorting, and pagination"""
    logger.debug(f"Querying app_roless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")
    
    service = App_rolesService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")
        
        result = await service.get_list(
            skip=skip, 
            limit=limit,
            query_dict=query_dict,
            sort=sort,
        )
        logger.debug(f"Found {result['total']} app_roless")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid app_roles query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying app_roless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/all", response_model=App_rolesListResponse)
async def query_app_roless_all(
    query: str = Query(None, description='Query conditions as JSON, e.g. {"id":2} or {"id":{"$gte":2}}'),
    sort: str = Query(None, description="Sort field (prefix with '-' for descending)"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=2000, description="Max number of records to return"),
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    # Query app_roless with filtering, sorting, and pagination without user limitation
    logger.debug(f"Querying app_roless: query={query}, sort={sort}, skip={skip}, limit={limit}, fields={fields}")

    service = App_rolesService(db)
    try:
        # Parse query JSON if provided
        query_dict = None
        if query:
            try:
                query_dict = json.loads(query)
            except json.JSONDecodeError:
                raise HTTPException(status_code=400, detail="Invalid query JSON format")

        result = await service.get_list(
            skip=skip,
            limit=limit,
            query_dict=query_dict,
            sort=sort
        )
        logger.debug(f"Found {result['total']} app_roless")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.warning(f"Invalid app_roles query: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error querying app_roless: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get("/{id}", response_model=App_rolesResponse)
async def get_app_roles(
    id: int,
    fields: str = Query(None, description="Comma-separated list of fields to return"),
    db: AsyncSession = Depends(get_db),
):
    """Get a single app_roles by ID"""
    logger.debug(f"Fetching app_roles with id: {id}, fields={fields}")
    
    service = App_rolesService(db)
    try:
        result = await service.get_by_id(id)
        if not result:
            logger.warning(f"App_roles with id {id} not found")
            raise HTTPException(status_code=404, detail="App_roles not found")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching app_roles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("", response_model=App_rolesResponse, status_code=201)
async def create_app_roles(
    data: App_rolesData,
    db: AsyncSession = Depends(get_db),
):
    """Create a new app_roles"""
    logger.debug(f"Creating new app_roles with data: {data}")
    
    service = App_rolesService(db)
    try:
        result = await service.create(data.model_dump())
        if not result:
            raise HTTPException(status_code=400, detail="Failed to create app_roles")
        
        logger.info(f"App_roles created successfully with id: {result.id}")
        return result
    except ValueError as e:
        logger.error(f"Validation error creating app_roles: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating app_roles: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.post("/batch", response_model=List[App_rolesResponse], status_code=201)
async def create_app_roless_batch(
    request: App_rolesBatchCreateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Create multiple app_roless in a single request"""
    logger.debug(f"Batch creating {len(request.items)} app_roless")
    
    service = App_rolesService(db)
    results = []
    
    try:
        for item_data in request.items:
            result = await service.create(item_data.model_dump())
            if result:
                results.append(result)
        
        logger.info(f"Batch created {len(results)} app_roless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch create: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch create failed: {str(e)}")


@router.put("/batch", response_model=List[App_rolesResponse])
async def update_app_roless_batch(
    request: App_rolesBatchUpdateRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update multiple app_roless in a single request"""
    logger.debug(f"Batch updating {len(request.items)} app_roless")
    
    service = App_rolesService(db)
    results = []
    
    try:
        for item in request.items:
            # Only include non-None values for partial updates
            update_dict = {k: v for k, v in item.updates.model_dump().items() if v is not None}
            result = await service.update(item.id, update_dict)
            if result:
                results.append(result)
        
        logger.info(f"Batch updated {len(results)} app_roless successfully")
        return results
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch update: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch update failed: {str(e)}")


@router.put("/{id}", response_model=App_rolesResponse)
async def update_app_roles(
    id: int,
    data: App_rolesUpdateData,
    db: AsyncSession = Depends(get_db),
):
    """Update an existing app_roles"""
    logger.debug(f"Updating app_roles {id} with data: {data}")

    service = App_rolesService(db)
    try:
        # Only include non-None values for partial updates
        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        result = await service.update(id, update_dict)
        if not result:
            logger.warning(f"App_roles with id {id} not found for update")
            raise HTTPException(status_code=404, detail="App_roles not found")
        
        logger.info(f"App_roles {id} updated successfully")
        return result
    except HTTPException:
        raise
    except ValueError as e:
        logger.error(f"Validation error updating app_roles {id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error updating app_roles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.delete("/batch")
async def delete_app_roless_batch(
    request: App_rolesBatchDeleteRequest,
    db: AsyncSession = Depends(get_db),
):
    """Delete multiple app_roless by their IDs"""
    logger.debug(f"Batch deleting {len(request.ids)} app_roless")
    
    service = App_rolesService(db)
    deleted_count = 0
    
    try:
        for item_id in request.ids:
            success = await service.delete(item_id)
            if success:
                deleted_count += 1
        
        logger.info(f"Batch deleted {deleted_count} app_roless successfully")
        return {"message": f"Successfully deleted {deleted_count} app_roless", "deleted_count": deleted_count}
    except Exception as e:
        await db.rollback()
        logger.error(f"Error in batch delete: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Batch delete failed: {str(e)}")


@router.delete("/{id}")
async def delete_app_roles(
    id: int,
    db: AsyncSession = Depends(get_db),
):
    """Delete a single app_roles by ID"""
    logger.debug(f"Deleting app_roles with id: {id}")
    
    service = App_rolesService(db)
    try:
        success = await service.delete(id)
        if not success:
            logger.warning(f"App_roles with id {id} not found for deletion")
            raise HTTPException(status_code=404, detail="App_roles not found")
        
        logger.info(f"App_roles {id} deleted successfully")
        return {"message": "App_roles deleted successfully", "id": id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting app_roles {id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")