async function main() {
    const Drive = await ethers.getContractFactory("Drive");
    const drive = await Drive.deploy();
    await drive.deployed();
  
    console.log("Drive deployed to:", drive.address);
  }
  
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
  