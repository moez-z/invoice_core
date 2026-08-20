import { NextRequest, NextResponse } from "next/server";
import DebitModel from "@/models/debit.model";
import { connectDB } from "@/lib/connectDB";
import { auth } from "@/lib/auth";

//create debit
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const { amount, fromUser, toUser, date, description, status, invoiceId } =
      await request.json();

    const payload = {
      amount,
      fromUser,
      toUser,
      date: date ?? new Date(),
      description: description ?? "",

      status: status ?? "pending",
      invoiceId: invoiceId ?? null,
      userId: session.user.id,
    };

    await connectDB();

    const data = await DebitModel.create(payload);

    return NextResponse.json({
      message: "Debit created successfully",
      data: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error || error?.message || "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const debits = await request.json();

    // Validate that debits is an array
    if (!Array.isArray(debits)) {
      return NextResponse.json(
        {
          message: "Invalid data format. Expected an array of debits.",
        },
        {
          status: 400,
        },
      );
    }

    // Add userId to each debit
    const payload = debits.map((debit) => ({
      amount: debit.amount,
      fromUser: debit.fromUser,
      toUser: debit.toUser,
      date: debit.date ?? new Date(),
      description: debit.description ?? "",
      status: debit.status ?? "pending",
      invoiceId: debit.invoiceId ?? null,
      userId: session.user.id,
    }));

    await connectDB();

    const data = await DebitModel.insertMany(payload);

    return NextResponse.json({
      message: "All debits created successfully",
      count: data.length,
      data: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error || error?.message || "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}

//get all debits
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const debitId = searchParams.get("debitId");

    //limit count
    const limit = 5;

    const skip = (page - 1) * limit;

    const query = {
      ...(debitId && { _id: debitId }),
      userId: session.user.id,
    };

    const [allDebits, totalCount] = await Promise.all([
      DebitModel.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
      DebitModel.countDocuments(query),
    ]);

    const totalPage = Math.ceil(totalCount / limit);

    return NextResponse.json({
      message: "Success",
      data: allDebits,
      totalCount,
      totalPage,
      page,
    });
  } catch (error: any) {
    return NextResponse.json({
      message: error || error.message || "Something went wrong",
    });
  }
}

//update debit
//update debit
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const body = await request.json();
    console.log("📥 Received body:", body); // ✅ Debug log
    
    const { debitId, status, amount, fromUser, toUser, date, description, invoiceId } = body;
    
    if (!debitId) {
      return NextResponse.json(
        { message: "Debit ID is required" },
        { status: 400 }
      );
    }

    console.log("🆔 Updating debit:", debitId, "with status:", status); // ✅ Debug log

    // ✅ Only include fields that should be updated (exclude undefined values)
    const payload: any = {};
    if (amount !== undefined) payload.amount = amount;
    if (fromUser !== undefined) payload.fromUser = fromUser;
    if (toUser !== undefined) payload.toUser = toUser;
    if (date !== undefined) payload.date = date;
    if (description !== undefined) payload.description = description;
    if (status !== undefined) payload.status = status;
    if (invoiceId !== undefined) payload.invoiceId = invoiceId;

    await connectDB();

    // ✅ Use { new: true } to return the updated document
    const updateDebit = await DebitModel.findByIdAndUpdate(
      debitId, 
      payload,
      { new: true, runValidators: true } // ✅ This is crucial!
    );

    if (!updateDebit) {
      return NextResponse.json(
        { message: "Debit not found" },
        { status: 404 }
      );
    }

    console.log("✅ Updated debit:", updateDebit); // ✅ Debug log

    return NextResponse.json({
      message: "Debit updated successfully", // Fixed typo
      data: updateDebit,
    });
  } catch (error: any) {
    console.error("❌ Update error:", error); // ✅ Debug log
    return NextResponse.json(
      {
        message: error?.message || "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}

//delete debit (optional - following same pattern)
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        },
      );
    }

    const { searchParams } = new URL(request.url);
    const debitId = searchParams.get("debitId");

    if (!debitId) {
      return NextResponse.json(
        {
          message: "Debit ID is required",
        },
        {
          status: 400,
        },
      );
    }

    await connectDB();

    await DebitModel.findByIdAndDelete(debitId);

    return NextResponse.json({
      message: "Debit deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error || error.message || "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}
